import { useEffect } from 'react';

import i18n, { systemLanguage } from '@/i18n';
import { useSettings } from '@/stores/settings';

/** Keeps i18next in step with the language chosen in the settings. */
export function LanguageSync() {
  const language = useSettings((s) => s.language);
  useEffect(() => {
    i18n.changeLanguage(language === 'system' ? systemLanguage() : language);
  }, [language]);
  return null;
}
