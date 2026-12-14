import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from './locales/en';
import { fr } from './locales/fr';
import { ko } from './locales/ko';

export const LANGUAGES = ['en', 'fr', 'ko'] as const;
export type Language = (typeof LANGUAGES)[number];

/** First phone language we support, English otherwise. */
export function systemLanguage(): Language {
  for (const locale of getLocales()) {
    const code = locale.languageCode as Language | null;
    if (code && LANGUAGES.includes(code)) return code;
  }
  return 'en';
}

const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, fr: { translation: fr }, ko: { translation: ko } },
  lng: systemLanguage(),
  fallbackLng: 'en',
  supportedLngs: LANGUAGES,
  // React already escapes text, i18next does not need to.
  interpolation: { escapeValue: false },
});

export default i18n;
