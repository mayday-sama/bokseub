import { View, type ViewProps } from 'react-native';

import { cn } from '@/lib/cn';

/** A rounded block on top of the background: groups related content. */
export function Surface({ className = '', ...props }: ViewProps & { className?: string }) {
  return (
    <View
      className={cn('rounded-card border border-border bg-surface p-4', className)}
      {...props}
    />
  );
}
