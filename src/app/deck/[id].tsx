import { FlashList } from '@shopify/flash-list';
import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, IconButton, Surface, Text } from '@/components/ui';
import type { Card } from '@/db/schema';
import { useDeck, useDeckCards } from '@/features/decks/queries';
import { speakKorean } from '@/features/speech/speak';
import { useDeckTitle, useMeaning } from '@/hooks/use-localized';
import { useNow } from '@/hooks/use-now';

function WordRow({ card }: { card: Card }) {
  const { t } = useTranslation();
  const meaning = useMeaning();
  return (
    <View className="flex-row items-center gap-3 border-b border-border py-2">
      <View className="flex-1">
        <Text variant="heading" accessibilityLanguage="ko-KR">
          {card.hangul}
        </Text>
        <Text variant="muted">{meaning(card)}</Text>
      </View>
      <Text variant="caption">{t(`deck.status.${card.scheduleStatus}`)}</Text>
      <IconButton
        icon="volume-medium"
        accessibilityLabel={t('deck.listen', { word: card.hangul })}
        onPress={() => speakKorean(card.hangul)}
      />
    </View>
  );
}

/** One deck: start a session (flip or typing) and browse its words. */
export default function DeckScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const now = useNow();
  const title = useDeckTitle();
  const { data: decks } = useDeck(id);
  const { data: cards } = useDeckCards(id);
  const deck = decks[0];
  const due = cards.filter((card) => card.dueAt <= now).length;
  const all = due === 0 ? '1' : '0';

  return (
    <SafeAreaView edges={['left', 'right']} className="flex-1 bg-background">
      <Stack.Screen options={{ title: deck ? title(deck) : '' }} />
      <FlashList
        data={cards}
        keyExtractor={(card) => String(card.id)}
        // The iOS header is translucent: this keeps the top of the list below it.
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => <WordRow card={item} />}
        ListHeaderComponent={
          <View className="mb-4 gap-3">
            <Surface className="gap-3">
              <Text variant="heading">{t('decks.toReview', { count: due })}</Text>
              {due === 0 ? <Text variant="muted">{t('deck.nothingDue')}</Text> : null}
              <Link
                href={{
                  pathname: '/review/[deckId]',
                  params: { deckId: id, exercise: 'flip', all },
                }}
                asChild
              >
                <Button
                  label={due === 0 ? t('deck.practiceAnyway') : t('deck.review')}
                  accessibilityHint={t('deck.reviewHint')}
                  testID="start-review"
                />
              </Link>
              <Link
                href={{
                  pathname: '/review/[deckId]',
                  params: { deckId: id, exercise: 'typing', all },
                }}
                asChild
              >
                <Button
                  variant="secondary"
                  label={t('deck.typing')}
                  accessibilityHint={t('deck.typingHint')}
                  testID="start-typing"
                />
              </Link>
            </Surface>
            <Text variant="heading" accessibilityRole="header">
              {t('deck.words')}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
