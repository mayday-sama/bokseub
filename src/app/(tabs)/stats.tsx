import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Screen, Surface, Text } from '@/components/ui';
import { useCardsByStatus, useReviewDays } from '@/features/decks/queries';
import { currentStreak, longestStreak, toDayKey } from '@/features/stats/streak';
import { useNow } from '@/hooks/use-now';

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <Surface
      className="min-w-[45%] flex-1 gap-1"
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <Text variant="caption">{label}</Text>
      <Text variant="title">{value}</Text>
    </Surface>
  );
}

/** Streak, review counts and how many words are new, in progress or known. */
export default function StatsScreen() {
  const { t } = useTranslation();
  const now = useNow();
  const { data: days } = useReviewDays();
  const { data: byStatus } = useCardsByStatus();

  const dayKeys = days.map((d) => d.day);
  const today = days.find((d) => d.day === toDayKey(now))?.count ?? 0;
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const statusCount = (status: 'new' | 'learning' | 'review') =>
    byStatus.find((s) => s.status === status)?.count ?? 0;
  const allWords = byStatus.reduce((sum, s) => sum + s.count, 0);

  return (
    <Screen>
      <Text variant="title" accessibilityRole="header" className="mt-12">
        {t('stats.title')}
      </Text>
      <View className="flex-row flex-wrap gap-3">
        <StatTile
          label={t('stats.streak')}
          value={t('stats.days', { count: currentStreak(dayKeys, now) })}
        />
        <StatTile
          label={t('stats.bestStreak')}
          value={t('stats.days', { count: longestStreak(dayKeys) })}
        />
        <StatTile label={t('stats.today')} value={String(today)} />
        <StatTile label={t('stats.total')} value={String(total)} />
      </View>

      <Text variant="heading" accessibilityRole="header">
        {t('stats.byStatus')}
      </Text>
      <Surface className="gap-3">
        {(['new', 'learning', 'review'] as const).map((status) => {
          const count = statusCount(status);
          const share = allWords ? count / allWords : 0;
          return (
            <View
              key={status}
              className="gap-1"
              accessible
              accessibilityLabel={`${t(`deck.status.${status}`)}: ${count}`}
            >
              <View className="flex-row justify-between">
                <Text>{t(`deck.status.${status}`)}</Text>
                <Text variant="muted">{count}</Text>
              </View>
              <View className="h-2 overflow-hidden rounded-full bg-border">
                <View
                  className="h-2 rounded-full bg-primary"
                  style={{ width: `${share * 100}%` }}
                />
              </View>
            </View>
          );
        })}
      </Surface>
    </Screen>
  );
}
