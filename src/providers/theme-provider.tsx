import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colorScheme, useColorScheme } from 'nativewind';
import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';

import { useSettings } from '@/stores/settings';
import { rgb, themeVariables, type Scheme } from '@/theme/tokens';

/** Light or dark, after applying the user's choice ("system" follows the phone). */
export function useScheme(): Scheme {
  return useColorScheme().colorScheme === 'dark' ? 'dark' : 'light';
}

/**
 * Applies the theme in three places:
 * - NativeWind (dark: variants) through colorScheme.set,
 * - Tailwind color tokens through CSS variables on the root view,
 * - React Navigation (headers, tab bar background) through its own theme object.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const preference = useSettings((s) => s.theme);
  const scheme = useScheme();

  useEffect(() => {
    colorScheme.set(preference);
  }, [preference]);

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: rgb(scheme, 'primary'),
      background: rgb(scheme, 'background'),
      card: rgb(scheme, 'surface'),
      text: rgb(scheme, 'text'),
      border: rgb(scheme, 'border'),
    },
  };

  return (
    <View style={[{ flex: 1 }, themeVariables[scheme]]} className="bg-background">
      <NavigationThemeProvider value={navigationTheme}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        {children}
      </NavigationThemeProvider>
    </View>
  );
}
