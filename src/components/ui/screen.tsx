import type { ReactNode } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cn } from '@/lib/cn';

/** On web, Expo Router draws the tab bar as a floating bar at the top of the page. */
export const WEB_TAB_BAR_OFFSET = Platform.OS === 'web' ? 64 : 0;

/**
 * Page container: safe area (notch, home indicator), padding and an optional scroll.
 * Screens with a navigation header leave the top edge to it; tab screens have
 * no header (`tab`), so they handle the top edge themselves.
 */
export function Screen({
  children,
  scroll = true,
  tab = false,
  avoidKeyboard = false,
  className = '',
}: {
  children: ReactNode;
  scroll?: boolean;
  tab?: boolean;
  /** iOS: scrolls so the keyboard does not cover the focused field. For long forms only. */
  avoidKeyboard?: boolean;
  className?: string;
}) {
  const content = (
    <View
      className={cn('gap-4 p-4', className)}
      style={tab ? { paddingTop: 16 + WEB_TAB_BAR_OFFSET } : undefined}
    >
      {children}
    </View>
  );
  return (
    <SafeAreaView
      edges={tab ? ['top', 'left', 'right'] : ['left', 'right', 'bottom']}
      className="flex-1 bg-background"
    >
      {scroll ? (
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          automaticallyAdjustKeyboardInsets={avoidKeyboard}
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      ) : (
        <View className="flex-1">{content}</View>
      )}
    </SafeAreaView>
  );
}
