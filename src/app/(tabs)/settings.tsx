import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Switch, View } from 'react-native';

import { Button, Screen, Segmented, Surface, Text } from '@/components/ui';
import { LANGUAGES, type Language } from '@/i18n';
import {
  cancelReminder,
  remindersSupported,
  scheduleDailyReminder,
} from '@/features/reminders/reminder';
import { useSettings, type ThemePreference } from '@/stores/settings';

const REMINDER_HOURS = [8, 12, 19, 21] as const;
const REPOSITORY_URL = 'https://github.com/mayday-sama/bokseup';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Surface className="gap-3">
      <Text variant="heading" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </Surface>
  );
}

export default function SettingsScreen() {
  const { t } = useTranslation();
  const settings = useSettings();
  const [reminderError, setReminderError] = useState<string | null>(null);

  /** Replaces the scheduled notification, or removes it (hour = null). */
  const changeReminder = async (hour: number | null) => {
    setReminderError(null);
    if (settings.reminder) await cancelReminder(settings.reminder.notificationId);
    if (hour === null) {
      settings.setReminder(null);
      return;
    }
    const notificationId = await scheduleDailyReminder(hour, 0, {
      title: t('settings.reminderTitle'),
      body: t('settings.reminderBody'),
    });
    if (notificationId) settings.setReminder({ hour, minute: 0, notificationId });
    else {
      settings.setReminder(null);
      setReminderError(t('settings.notificationsDenied'));
    }
  };

  return (
    <Screen>
      <Text variant="title" accessibilityRole="header" className="mt-12">
        {t('settings.title')}
      </Text>

      <Section title={t('settings.language')}>
        <Segmented<Language | 'system'>
          accessibilityLabel={t('settings.language')}
          value={settings.language}
          onChange={settings.setLanguage}
          options={[
            { value: 'system', label: t('settings.system') },
            ...LANGUAGES.map((language) => ({
              value: language,
              label: t(`languages.${language}`),
            })),
          ]}
        />
      </Section>

      <Section title={t('settings.theme')}>
        <Segmented<ThemePreference>
          accessibilityLabel={t('settings.theme')}
          value={settings.theme}
          onChange={settings.setTheme}
          options={[
            { value: 'system', label: t('settings.system') },
            { value: 'light', label: t('settings.light') },
            { value: 'dark', label: t('settings.dark') },
          ]}
        />
        <View className="flex-row items-center justify-between">
          <Text>{t('settings.showRomanization')}</Text>
          <Switch
            accessibilityLabel={t('settings.showRomanization')}
            value={settings.showRomanization}
            onValueChange={settings.setShowRomanization}
          />
        </View>
      </Section>

      <Section title={t('settings.reminder')}>
        {remindersSupported ? (
          <Segmented<string>
            accessibilityLabel={t('settings.reminderTime')}
            value={settings.reminder ? String(settings.reminder.hour) : 'off'}
            onChange={(value) => changeReminder(value === 'off' ? null : Number(value))}
            options={[
              { value: 'off', label: t('settings.reminderOff') },
              ...REMINDER_HOURS.map((hour) => ({ value: String(hour), label: `${hour}:00` })),
            ]}
          />
        ) : (
          <Text variant="muted">{t('settings.notificationsWeb')}</Text>
        )}
        {reminderError ? <Text className="text-again">{reminderError}</Text> : null}
      </Section>

      <Section title={t('settings.about')}>
        <Text variant="muted">
          {t('settings.version', { version: Constants.expoConfig?.version ?? '?' })}
        </Text>
        <Button
          variant="secondary"
          label={t('settings.source')}
          onPress={() => WebBrowser.openBrowserAsync(REPOSITORY_URL)}
        />
      </Section>
    </Screen>
  );
}
