import { asc, count, eq, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { cards, decks, reviews } from '@/db/schema';

/**
 * Live queries: Drizzle re-runs them when the table in `from()` changes.
 * We read from `cards` so a review or a download refreshes the counts.
 * `now` is a dependency because "due" depends on the current time.
 */
export function useDecksSummary(now: Date) {
  return useLiveQuery(
    db
      .select({
        id: decks.id,
        source: decks.source,
        titleEn: decks.titleEn,
        titleFr: decks.titleFr,
        titleKo: decks.titleKo,
        total: count(cards.id),
        due: sql<number>`sum(case when ${cards.dueAt} <= ${now.getTime()} then 1 else 0 end)`,
      })
      .from(cards)
      .innerJoin(decks, eq(cards.deckId, decks.id))
      .groupBy(decks.id)
      .orderBy(asc(decks.createdAt)),
    [now.getTime()],
  );
}

export function useDeckCards(deckId: string) {
  return useLiveQuery(
    db.select().from(cards).where(eq(cards.deckId, deckId)).orderBy(asc(cards.id)),
    [deckId],
  );
}

export function useDeck(deckId: string) {
  return useLiveQuery(db.select().from(decks).where(eq(decks.id, deckId)), [deckId]);
}

/** Distinct review days, and how many reviews per day. */
export function useReviewDays() {
  return useLiveQuery(
    db
      .select({ day: reviews.day, count: count() })
      .from(reviews)
      .groupBy(reviews.day)
      .orderBy(asc(reviews.day)),
  );
}

export function useCardsByStatus() {
  return useLiveQuery(
    db
      .select({ status: cards.scheduleStatus, count: count() })
      .from(cards)
      .groupBy(cards.scheduleStatus),
  );
}

export function useDownloadedDeckIds() {
  return useLiveQuery(db.select({ id: decks.id }).from(decks));
}
