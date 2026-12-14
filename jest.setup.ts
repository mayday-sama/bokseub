// MMKV is a native module: in tests we replace it with an in-memory map.
jest.mock('react-native-mmkv', () => {
  const store = new Map<string, string>();
  return {
    createMMKV: () => ({
      getString: (key: string) => store.get(key),
      set: (key: string, value: string) => store.set(key, value),
      remove: (key: string) => store.delete(key),
    }),
  };
});

// Real i18n setup, forced to English so assertions can use English text.
import i18n from '@/i18n';
i18n.changeLanguage('en');
