import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { db } from '@/db/client';

import { catalogSchema, deckFileSchema, type Catalog } from './deck-file';
import { importDeck } from './repository';

/**
 * The catalog is a set of static JSON files in this repository (catalog/).
 * No backend: GitHub serves them. Set EXPO_PUBLIC_CATALOG_URL to test with
 * a local server or a fork.
 */
export const CATALOG_URL =
  process.env.EXPO_PUBLIC_CATALOG_URL ??
  'https://raw.githubusercontent.com/mayday-sama/bokseup/main/catalog/';

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

export async function fetchCatalog(): Promise<Catalog> {
  return catalogSchema.parse(await fetchJson(new URL('index.json', CATALOG_URL).toString()));
}

/**
 * TanStack Query handles the network state for us: loading, error, retries
 * and caching. The list stays fresh for an hour before it is fetched again.
 */
export function useCatalog() {
  return useQuery({ queryKey: ['catalog'], queryFn: fetchCatalog, staleTime: 60 * 60 * 1000 });
}

/** Downloads one deck file, checks it with Zod, then saves it in SQLite. */
export function useDownloadDeck() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (entry: Catalog['decks'][number]) => {
      const deck = deckFileSchema.parse(
        await fetchJson(new URL(entry.path, CATALOG_URL).toString()),
      );
      importDeck(db, deck, 'catalog');
      return deck.id;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['catalog'] }),
  });
}
