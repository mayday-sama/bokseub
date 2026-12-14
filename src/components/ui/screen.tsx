import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cn } from '@/lib/cn';

/**
 * Page container: safe area (notch, home indicator), padding and an optional scroll.
 * The top edge is left to the navigation header when there is one.
 */
export function Screen({
  children,
  scroll = true,
  className = '',
}: {
  children: ReactNode;
  scroll?: boolean;
  className?: string;
}) {
  const content = <View className={cn('gap-4 p-4', className)}>{children}</View>;
  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} className="flex-1 bg-background">
      {scroll ? (
        <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
          {content}
        </ScrollView>
      ) : (
        <View className="flex-1">{content}</View>
      )}
    </SafeAreaView>
  );
}
