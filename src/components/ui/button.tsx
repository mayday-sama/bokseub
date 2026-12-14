import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';

import { Text } from './text';
import { cn } from '@/lib/cn';

const containers = {
  primary: 'bg-primary',
  secondary: 'bg-surface border border-border',
  ghost: 'bg-transparent',
} as const;

const labels = {
  primary: 'text-on-primary',
  secondary: 'text-text',
  ghost: 'text-primary',
} as const;

type ButtonProps = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: keyof typeof containers;
  loading?: boolean;
  className?: string;
};

/** Button with a 48 px minimum height, the recommended touch target size. */
export function Button({
  label,
  variant = 'primary',
  loading = false,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      className={cn(
        'min-h-12 flex-row items-center justify-center gap-2 rounded-xl px-5 py-3 active:opacity-70',
        containers[variant],
        isDisabled && 'opacity-50',
        className,
      )}
      {...props}
    >
      {loading ? <ActivityIndicator /> : null}
      <Text className={cn('font-semibold', labels[variant])}>{label}</Text>
    </Pressable>
  );
}
