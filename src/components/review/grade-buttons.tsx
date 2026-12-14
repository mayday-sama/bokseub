import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui';
import { GRADES, intervalLabel, type GradeName } from '@/features/srs/scheduler';

const COLORS: Record<GradeName, string> = {
  again: 'border-again',
  hard: 'border-hard',
  good: 'border-good',
  easy: 'border-easy',
};

/** Four answer buttons, each showing when the card would come back. */
export function GradeButtons({
  dueDates,
  now,
  onGrade,
}: {
  dueDates: Record<GradeName, Date>;
  now: Date;
  onGrade: (grade: GradeName) => void;
}) {
  const { t } = useTranslation();
  return (
    <View className="flex-row gap-2">
      {GRADES.map((grade) => {
        const label = intervalLabel(now, dueDates[grade]);
        const interval = t(`review.interval.${label.unit}`, { value: label.value });
        const name = t(`review.grade.${grade}`);
        return (
          <Pressable
            key={grade}
            accessibilityRole="button"
            accessibilityLabel={t('review.gradeA11y', { grade: name, interval })}
            onPress={() => onGrade(grade)}
            testID={`grade-${grade}`}
            className={`min-h-16 flex-1 items-center justify-center rounded-xl border-2 bg-surface px-1 py-2 active:opacity-70 ${COLORS[grade]}`}
          >
            <Text className="font-semibold">{name}</Text>
            <Text variant="caption">{interval}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
