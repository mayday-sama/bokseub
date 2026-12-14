import catalogIndex from '../../../catalog/index.json';
import food from '../../../catalog/decks/food.json';
import verbs from '../../../catalog/decks/verbs.json';
import essentials from '../decks/essentials.json';

import { catalogSchema, deckFileSchema } from '@/features/decks/deck-file';
import { isHangulSyllable } from '@/features/hangul/jamo';

/** Every deck file shipped with the app or in the catalog must be valid. */
const catalogFiles: Record<string, unknown> = {
  'decks/food.json': food,
  'decks/verbs.json': verbs,
};
const decks = { essentials, ...catalogFiles };

describe.each(Object.entries(decks))('%s', (_name, file) => {
  const deck = deckFileSchema.parse(file);

  it('has no duplicate word', () => {
    const words = deck.cards.map((c) => c.hangul);
    expect(new Set(words).size).toBe(words.length);
  });

  it('writes words in Hangul and romanization in lowercase Latin letters', () => {
    for (const card of deck.cards) {
      expect(Array.from(card.hangul).every(isHangulSyllable)).toBe(true);
      expect(card.romanization).toMatch(/^[a-z' -]+$/);
    }
  });
});

describe('catalog/index.json', () => {
  const catalog = catalogSchema.parse(catalogIndex);

  it.each(catalog.decks)('$id points to a file with the announced size', (entry) => {
    const deck = deckFileSchema.parse(catalogFiles[entry.path]);
    expect(deck.id).toBe(entry.id);
    expect(deck.version).toBe(entry.version);
    expect(deck.cards).toHaveLength(entry.cardCount);
  });
});
