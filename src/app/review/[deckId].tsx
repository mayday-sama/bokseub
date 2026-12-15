import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { CardBack, CardFront } from '@/components/review/card-faces';
import { FlipCard } from '@/components/review/flip-card';
import { GradeButtons } from '@/components/review/grade-buttons';
import { TypingExercise } from '@/components/review/typing-exercise';
import { Button, IconButton, Screen, Surface, Text } from '@/components/ui';
import { db } from '@/db/client';
import type { Card } from '@/db/schema';
import { allCards, dueCards, recordReview } from '@/features/decks/repository';
import { speakKorean } from '@/features/speech/speak';
import { previewDueDates, type GradeName } from '@/features/srs/scheduler';
import { advanceQueue } from '@/features/srs/session-queue';
import { useMeaning } from '@/hooks/use-localized';
import { useScheduler } from '@/providers/data-provider';

type Params = { deckId: string; exercise?: 'flip' | 'typing'; all?: '0' | '1' };

/**
 * A review session. The list of cards is read once when the session starts
 * (not live), so answering a card does not reshuffle the screen.
 */
export default function ReviewScreen() {
  const { deckId, exercise = 'flip', all } = useLocalSearchParams<Params>();
  const { t } = useTranslation();
  const scheduler = useScheduler();
  const meaning = useMeaning();

  const [queue, setQueue] = useState<Card[]>(() =>
    all === '1' ? allCards(db, deckId) : dueCards(db, deckId),
  );
  const [total] = useState(queue.length);
  const [finished, setFinished] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = queue[0];
  const now = useMemo(() => new Date(), [card]); // eslint-disable-line react-hooks/exhaustive-deps
  const dueDates = useMemo(
    () => (card ? previewDueDates(scheduler, card.id, card, now) : null),
    [scheduler, card, now],
  );

  const answer = (grade: GradeName) => {
    if (!card) return;
    const answeredAt = new Date();
    const updated = recordReview(db, scheduler, card, grade, exercise, answeredAt);
    const next = advanceQueue(queue, updated, answeredAt);
    setQueue(next.queue);
    if (next.finished) setFinished((n) => n + 1);
    setAnswered((n) => n + 1);
    setFlipped(false);
  };

  if (!card) {
    return (
      <Screen>
        <Stack.Screen options={{ title: t('review.doneTitle') }} />
        <Surface className="items-center gap-4 py-10" accessibilityLiveRegion="polite">
          <Text variant="title">{t('review.doneTitle')}</Text>
          <Text variant="muted">{t('review.doneBody', { count: answered })}</Text>
          <Button
            label={t('review.backToDeck')}
            onPress={() => router.back()}
            testID="back-to-deck"
          />
        </Surface>
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: t('review.progress', { done: finished, total }) }} />
      <View
        className="h-2 overflow-hidden rounded-full bg-border"
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: total, now: finished }}
      >
        <View
          className="h-2 bg-primary"
          style={{ width: `${(finished / Math.max(total, 1)) * 100}%` }}
        />
      </View>

      {exercise === 'typing' ? (
        <TypingExercise key={`${card.id}-${answered}`} card={card} onDone={answer} />
      ) : (
        <>
          <FlipCard
            key={`${card.id}-${answered}`}
            flipped={flipped}
            onFlip={() => setFlipped((f) => !f)}
            onSwipe={(direction) => answer(direction === 'right' ? 'good' : 'again')}
            accessibilityLabel={flipped ? `${card.hangul}, ${meaning(card)}` : card.hangul}
            front={<CardFront card={card} />}
            back={<CardBack card={card} />}
          />
          <View className="items-center">
            <IconButton
              icon="volume-high"
              accessibilityLabel={t('deck.listen', { word: card.hangul })}
              onPress={() => speakKorean(card.hangul)}
            />
          </View>
          {flipped && dueDates ? (
            <>
              <GradeButtons dueDates={dueDates} now={now} onGrade={answer} />
              <Text variant="caption" className="text-center">
                {t('review.swipeHint')}
              </Text>
            </>
          ) : (
            <>
              <Button
                label={t('review.showAnswer')}
                onPress={() => setFlipped(true)}
                testID="show-answer"
              />
              <Text variant="caption" className="text-center">
                {t('review.tapToFlip')}
              </Text>
            </>
          )}
        </>
      )}
    </Screen>
  );
}
