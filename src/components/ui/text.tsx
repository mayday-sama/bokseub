import { Text as RNText, type TextProps } from 'react-native';
import { cn } from '@/lib/cn';

const variants = {
  title: 'text-3xl font-bold text-text',
  heading: 'text-xl font-semibold text-text',
  body: 'text-base text-text',
  muted: 'text-base text-muted',
  caption: 'text-sm text-muted',
  /** Big Hangul on cards. */
  korean: 'text-5xl font-semibold text-text',
} as const;

export type TextVariant = keyof typeof variants;

/**
 * App text with a few fixed styles. Font scaling stays on (the default), so
 * text follows the size chosen in the phone's accessibility settings.
 */
export function Text({
  variant = 'body',
  className = '',
  ...props
}: TextProps & { variant?: TextVariant; className?: string }) {
  return <RNText className={cn(variants[variant], className)} {...props} />;
}
