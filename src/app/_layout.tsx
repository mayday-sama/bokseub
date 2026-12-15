import '@/global.css';
import '@/i18n';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Button, Screen, Text } from '@/components/ui';
import { configureNotifications } from '@/features/reminders/reminder';
import { Sentry, sentryEnabled } from '@/lib/sentry';
import { DataProvider } from '@/providers/data-provider';
import { LanguageSync } from '@/providers/language-sync';
import { ThemeProvider } from '@/providers/theme-provider';

// Keep the splash screen until the database is ready.
SplashScreen.preventAutoHideAsync();
configureNotifications();

const queryClient = new QueryClient();

function HideSplash() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);
  return null;
}

function StartupError({ error }: { error: Error }) {
  const { t } = useTranslation();
  useEffect(() => {
    SplashScreen.hideAsync();
    Sentry.captureException(error);
  }, [error]);
  return (
    <Screen>
      <Text variant="heading">{t('common.error')}</Text>
      <Text variant="muted">{error.message}</Text>
    </Screen>
  );
}

function RootNavigator() {
  const { t } = useTranslation();
  return (
    <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="deck/[id]" options={{ title: '' }} />
      <Stack.Screen name="review/[deckId]" options={{ title: '' }} />
      <Stack.Screen
        name="catalog"
        options={{
          presentation: 'modal',
          title: t('catalog.title'),
          headerRight: () => <CloseButton />,
        }}
      />
      <Stack.Screen
        name="word/new"
        options={{
          presentation: 'modal',
          title: t('word.title'),
          headerRight: () => <CloseButton />,
        }}
      />
    </Stack>
  );
}

function CloseButton() {
  const { t } = useTranslation();
  return <Button variant="ghost" label={t('common.close')} onPress={() => router.back()} />;
}

/**
 * Root of the app. Providers, from the outside in:
 * gestures, server cache (TanStack Query), theme, local data, then navigation.
 */
function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <LanguageSync />
          <DataProvider fallback={null} renderError={(error) => <StartupError error={error} />}>
            <HideSplash />
            <RootNavigator />
          </DataProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

export default sentryEnabled ? Sentry.wrap(RootLayout) : RootLayout;
