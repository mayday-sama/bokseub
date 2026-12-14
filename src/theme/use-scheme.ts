import { useColorScheme } from 'nativewind';

import type { Scheme } from './tokens';

/** Light or dark, after applying the user's choice ("system" follows the phone). */
export function useScheme(): Scheme {
  return useColorScheme().colorScheme === 'dark' ? 'dark' : 'light';
}
