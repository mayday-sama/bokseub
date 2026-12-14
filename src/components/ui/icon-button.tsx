import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';

import { useScheme } from '@/providers/theme-provider';
import { rgb, type ColorToken } from '@/theme/tokens';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Icon-only button. The label is required: it is what a screen reader says. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  color = 'primary',
  size = 24,
}: {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  color?: ColorToken;
  size?: number;
}) {
  const scheme = useScheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={8}
      className="h-11 w-11 items-center justify-center rounded-full active:opacity-60"
    >
      <Ionicons name={icon} size={size} color={rgb(scheme, color)} />
    </Pressable>
  );
}
