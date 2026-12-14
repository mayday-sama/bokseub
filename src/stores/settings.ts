import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Language } from '@/i18n';
import { zustandStorage } from '@/lib/storage';

export type ThemePreference = 'system' | 'light' | 'dark';

export type Reminder = {
  hour: number;
  minute: number;
  /** Id of the scheduled local notification, to cancel it later. */
  notificationId: string;
};

type SettingsState = {
  language: Language | 'system';
  theme: ThemePreference;
  showRomanization: boolean;
  reminder: Reminder | null;
  setLanguage: (language: Language | 'system') => void;
  setTheme: (theme: ThemePreference) => void;
  setShowRomanization: (show: boolean) => void;
  setReminder: (reminder: Reminder | null) => void;
};

/**
 * User preferences. Zustand keeps them in memory for React, and `persist`
 * writes every change to MMKV so they survive a restart.
 */
export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'system',
      theme: 'system',
      showRomanization: true,
      reminder: null,
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      setShowRomanization: (showRomanization) => set({ showRomanization }),
      setReminder: (reminder) => set({ reminder }),
    }),
    {
      name: 'settings',
      version: 1,
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);
