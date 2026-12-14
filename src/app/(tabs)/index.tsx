import { FlashList } from '@shopify/flash-list';
import { Link, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Surface, Text } from '@/components/ui';
import { WEB_TAB_BAR_OFFSET } from '@/components/ui/screen';
import { useDecksSummary } from '@/features/decks/queries';
import { useDeckTitle } from '@/hooks/use-localized';
import { useNow } from '@/hooks/use-now';

/** Home: the list of decks with how many cards are due in each. */
export default function DecksScreen() {
  const { t } = useTranslation();
  const now = useNow();
  const { data: decks } = useDecksSummary(now);
  const title = useDeckTitle();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: false }} />
      <FlashList
        data={decks}
        keyExtractor={(deck) => deck.id}
        contentContainerStyle={{ padding: 16, paddingTop: 16 + WEB_TAB_BAR_OFFSET }}
        ItemSeparatorComponent={() => <View className="h-3" />}
        ListHeaderComponent={
          <Text variant="title" className="mb-4" accessibilityRole="header">
            {t('decks.title')}
          </Text>
        }
        renderItem={({ item }) => (
          <Link href={{ pathname: '/deck/[id]', params: { id: item.id } }} asChild>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${title(item)}, ${t('decks.words', { count: item.total })}, ${t('decks.toReview', { count: item.due ?? 0 })}`}
              className="active:opacity-70"
              testID={`deck-${item.id}`}
            >
              <Surface className="gap-1">
                <Text variant="heading">{title(item)}</Text>
                <View className="flex-row justify-between">
                  <Text variant="muted">{t('decks.words', { count: item.total })}</Text>
                  <Text className={item.due ? 'font-semibold text-primary' : 'text-muted'}>
                    {t('decks.toReview', { count: item.due ?? 0 })}
                  </Text>
                </View>
              </Surface>
            </Pressable>
          </Link>
        )}
        ListFooterComponent={
          <View className="mt-6 gap-3">
            <Link href="/catalog" asChild>
              <Button variant="secondary" label={t('decks.browseCatalog')} testID="open-catalog" />
            </Link>
            <Link href="/word/new" asChild>
              <Button variant="ghost" label={t('decks.addWord')} />
            </Link>
          </View>
        }
      />
    </SafeAreaView>
  );
}
