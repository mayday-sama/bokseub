import { z } from 'zod';

/**
 * Format of a deck file (src/data/decks/*.json and catalog/decks/*.json).
 * Downloaded files come from the network, so we never trust them blindly:
 * Zod checks the shape at runtime and gives us the TypeScript type for free.
 */
const localized = z.object({ en: z.string().min(1), fr: z.string().min(1), ko: z.string().min(1) });

export const deckCardSchema = z.object({
  hangul: z.string().min(1),
  romanization: z.string().min(1),
  meaning: z.object({ en: z.string().min(1), fr: z.string().min(1) }),
  example: z.object({ ko: z.string(), en: z.string(), fr: z.string() }).optional(),
});

export const deckFileSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  version: z.number().int().positive(),
  title: localized,
  description: localized.optional(),
  cards: z.array(deckCardSchema).min(1),
});

export const catalogSchema = z.object({
  version: z.number().int(),
  decks: z.array(
    z.object({
      id: z.string(),
      version: z.number().int().positive(),
      title: localized,
      cardCount: z.number().int(),
      path: z.string(),
    }),
  ),
});

export type DeckFile = z.infer<typeof deckFileSchema>;
export type Catalog = z.infer<typeof catalogSchema>;
export type LocalizedText = z.infer<typeof localized>;
