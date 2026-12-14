import 'i18next';

import type { en } from './locales/en';

// Makes t('some.key') type-checked: a typo in a key is a compile error.
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en };
  }
}
