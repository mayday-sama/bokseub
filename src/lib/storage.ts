import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

/**
 * MMKV is a fast key-value store written in C++ (localStorage on web).
 * We use it for small preferences; the vocabulary lives in SQLite.
 */
export const storage = createMMKV({ id: 'bokseup' });

/** Adapter so zustand's `persist` middleware can save into MMKV. */
export const zustandStorage: StateStorage = {
  getItem: (key) => storage.getString(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.remove(key),
};
