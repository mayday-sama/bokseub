import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput, View } from 'react-native';

import { Button, IconButton, Surface, Text } from '@/components/ui';
import type { Card } from '@/db/schema';
import { checkAnswer, type AnswerCheck } from '@/features/hangul/check-answer';
import { speakKorean } from '@/features/speech/speak';
import type { GradeName } from '@/features/srs/scheduler';
import { useMeaning } from '@/hooks/use-localized';
import { useScheme } from '@/providers/theme-provider';
import { rgb } from '@/theme/tokens';

import { AnswerFeedback } from './answer-feedback';

/**
 * Dictation: the learner sees the meaning (and can listen to the word), then
 * types it in Hangul. A right answer counts as "good", a wrong one as "again".
 */
export function TypingExercise({
  card,
  onDone,
}: {
  card: Card;
  onDone: (grade: GradeName) => void;
}) {
  const { t } = useTranslation();
  const meaning = useMeaning();
  const scheme = useScheme();
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<AnswerCheck | null>(null);

  const check = () => {
    if (answer.trim()) setResult(checkAnswer(card.hangul, answer));
  };

  return (
    <View className="gap-4">
      <Surface className="items-center gap-2 py-8">
        <Text variant="caption">{t('typing.prompt')}</Text>
        <Text variant="title" className="text-center">
          {meaning(card)}
        </Text>
        <IconButton
          icon="volume-high"
          accessibilityLabel={t('typing.listen')}
          onPress={() => speakKorean(card.hangul)}
        />
      </Surface>

      <TextInput
        value={answer}
        onChangeText={setAnswer}
        editable={!result}
        placeholder={t('typing.placeholder')}
        placeholderTextColor={rgb(scheme, 'muted')}
        accessibilityLabel={t('typing.prompt')}
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={check}
        testID="typing-input"
        className="min-h-14 rounded-xl border border-border bg-surface px-4 text-center text-2xl text-text"
      />

      {result ? (
        <View className="gap-4" accessibilityLiveRegion="polite">
          <Text
            variant="heading"
            className={`text-center ${result.isCorrect ? 'text-good' : 'text-again'}`}
          >
            {result.isCorrect ? t('typing.correct') : t('typing.wrong')}
          </Text>
          {result.isCorrect ? null : (
            <>
              <AnswerFeedback result={result} />
              <Text variant="muted" className="text-center">
                {t('typing.answer', { word: card.hangul })}
              </Text>
            </>
          )}
          <Button
            label={t('typing.next')}
            onPress={() => onDone(result.isCorrect ? 'good' : 'again')}
            testID="typing-next"
          />
        </View>
      ) : (
        <Button
          label={t('typing.check')}
          onPress={check}
          disabled={!answer.trim()}
          testID="typing-check"
        />
      )}
    </View>
  );
}
