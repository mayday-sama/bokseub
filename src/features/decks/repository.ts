import { and, asc, eq, lte } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { cards, decks, reviews, type Card } from '@/db/schema';
import { newSrsState, reviewCard, type GradeName, type Scheduler } from '@/features/srs/scheduler';
import { toDayKey } from '@/features/stats/streak';

import type { DeckFile } from './deck-file';

export const MY_WORDS_DECK_ID = 'my-words';

/**
 * Writes a deck and its words. Safe to call again with a newer version of the
 * same file: titles are updated, existing words keep their review progress,
 * new words are added.
 *
 * expo-sqlite is synchronous here, so the whole import runs in one transaction:
 * either every word is saved, or none is.
 */
export function importDeck(
  db: Database,
  deck: DeckFile,
  source: 'builtin' | 'catalog',
  now = new Date(),
) {
  db.transaction((tx) => {
    const titles = { titleEn: deck.title.en, titleFr: deck.title.fr, titleKo: deck.title.ko };
    tx.insert(decks)
      .values({ id: deck.id, source, version: deck.version, ...titles })
      .onConflictDoUpdate({ target: decks.id, set: { version: deck.version, ...titles } })
      .run();

    for (const card of deck.cards) {
      tx.insert(cards)
        .values({
          deckId: deck.id,
          hangul: card.hangul,
          romanization: card.romanization,
          meaningEn: card.meaning.en,
          meaningFr: card.meaning.fr,
          exampleKo: card.example?.ko,
          exampleEn: card.example?.en,
          exampleFr: card.example?.fr,
          ...newSrsState(now),
        })
        // The unique index on (deck_id, hangul) skips words we already have.
        .onConflictDoNothing()
        .run();
    }
  });
}

/** Imports a built-in deck on first launch, or when the app ships a newer version. */
export function ensureBuiltinDeck(db: Database, deck: DeckFile) {
  const existing = db
    .select({ version: decks.version })
    .from(decks)
    .where(eq(decks.id, deck.id))
    .get();
  if (!existing || existing.version < deck.version) importDeck(db, deck, 'builtin');
}

/** Cards to review now, oldest due date first. */
export function dueCards(db: Database, deckId: string, now = new Date()): Card[] {
  return db
    .select()
    .from(cards)
    .where(and(eq(cards.deckId, deckId), lte(cards.dueAt, now)))
    .orderBy(asc(cards.dueAt))
    .all();
}

/** Every card of a deck, for "practice anyway" when nothing is due. */
export function allCards(db: Database, deckId: string): Card[] {
  return db.select().from(cards).where(eq(cards.deckId, deckId)).orderBy(asc(cards.id)).all();
}

/**
 * Saves an answer: new spaced repetition state on the card, plus one row in
 * the review log (used by statistics and the streak). Returns the updated card.
 */
export function recordReview(
  db: Database,
  scheduler: Scheduler,
  card: Card,
  grade: GradeName,
  exercise: 'flip' | 'typing',
  now = new Date(),
): Card {
  const next = reviewCard(scheduler, card.id, card, grade, now);
  db.transaction((tx) => {
    tx.update(cards).set(next).where(eq(cards.id, card.id)).run();
    tx.insert(reviews)
      .values({
        cardId: card.id,
        rating: ['again', 'hard', 'good', 'easy'].indexOf(grade) + 1,
        exercise,
        reviewedAt: now,
        day: toDayKey(now),
      })
      .run();
  });
  return { ...card, ...next };
}

export type NewWord = {
  hangul: string;
  romanization: string;
  meaningEn: string;
  meaningFr: string;
  exampleKo?: string;
  exampleEn?: string;
  exampleFr?: string;
};

/** Adds a word typed by the user to the "My words" deck, created on first use. */
export function addUserWord(
  db: Database,
  word: NewWord,
  titles: { titleEn: string; titleFr: string; titleKo: string },
  now = new Date(),
): { added: boolean } {
  let added = false;
  db.transaction((tx) => {
    tx.insert(decks)
      .values({ id: MY_WORDS_DECK_ID, source: 'user', ...titles })
      .onConflictDoNothing()
      .run();
    const result = tx
      .insert(cards)
      .values({ deckId: MY_WORDS_DECK_ID, ...word, ...newSrsState(now) })
      .onConflictDoNothing()
      .run();
    added = result.changes > 0;
  });
  return { added };
}

/** Whether a hangul word already exists in "My words" (for form validation). */
export function userWordExists(db: Database, hangul: string): boolean {
  return (
    db
      .select({ id: cards.id })
      .from(cards)
      .where(and(eq(cards.deckId, MY_WORDS_DECK_ID), eq(cards.hangul, hangul)))
      .get() !== undefined
  );
}
