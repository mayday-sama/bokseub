import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';

import { Button, Screen, Surface, Text } from '@/components/ui';
import { useCatalog, useDownloadDeck } from '@/features/decks/catalog';
import { useDownloadedDeckIds } from '@/features/decks/queries';
import type { Language } from '@/i18n';

/** Remote deck list. Network state (loading, error, retry) comes from TanStack Query. */
export default function CatalogScreen() {
  const { t, i18n } = useTranslation();
  const catalog = useCatalog();
  const download = useDownloadDeck();
  const { data: downloaded } = useDownloadedDeckIds();
  const downloadedIds = new Set(downloaded.map((d) => d.id));
  const language = i18n.language as Language;

  return (
    <Screen>
      <Text variant="muted">{t('catalog.intro')}</Text>

      {catalog.isPending ? <ActivityIndicator accessibilityLabel={t('common.loading')} /> : null}

      {catalog.isError ? (
        <Surface className="gap-3" accessibilityLiveRegion="polite">
          <Text>{t('catalog.error')}</Text>
          <Button variant="secondary" label={t('common.retry')} onPress={() => catalog.refetch()} />
        </Surface>
      ) : null}

      {catalog.data?.decks.map((entry) => {
        const isDownloaded = downloadedIds.has(entry.id);
        const isDownloading = download.isPending && download.variables?.id === entry.id;
        return (
          <Surface key={entry.id} className="gap-3">
            <View>
              <Text variant="heading">{entry.title[language] ?? entry.title.en}</Text>
              <Text variant="muted">{t('catalog.words', { count: entry.cardCount })}</Text>
            </View>
            <Button
              variant={isDownloaded ? 'secondary' : 'primary'}
              label={
                isDownloading
                  ? t('catalog.downloading')
                  : isDownloaded
                    ? t('catalog.downloaded')
                    : t('catalog.download')
              }
              loading={isDownloading}
              disabled={isDownloaded}
              onPress={() => download.mutate(entry)}
              testID={`download-${entry.id}`}
            />
          </Surface>
        );
      })}

      {download.isError ? <Text className="text-again">{t('catalog.error')}</Text> : null}
    </Screen>
  );
}
