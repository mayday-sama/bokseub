import { relations, sql } from 'drizzle-orm';
import { index, integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

/**
 * Three tables:
 * - decks: a named list of words (built in, downloaded from the catalog, or made by the user)
 * - cards: one word, plus its spaced repetition state (when it is due, how well it is known)
 * - reviews: one row per answer, kept for statistics and the daily streak
 *
 * Dates are stored as integers (milliseconds since 1970). Drizzle converts
 * them to Date objects for us with `mode: 'timestamp_ms'`.
 */

export const decks = sqliteTable('decks', {
  id: text('id').primaryKey(),
  source: text('source', { enum: ['builtin', 'catalog', 'user'] }).notNull(),
  version: integer('version').notNull().default(1),
  titleEn: text('title_en').notNull(),
  titleFr: text('title_fr').notNull(),
  titleKo: text('title_ko').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const cards = sqliteTable(
  'cards',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    deckId: text('deck_id')
      .notNull()
      .references(() => decks.id, { onDelete: 'cascade' }),
    hangul: text('hangul').notNull(),
    romanization: text('romanization').notNull(),
    meaningEn: text('meaning_en').notNull(),
    meaningFr: text('meaning_fr').notNull(),
    exampleKo: text('example_ko'),
    exampleEn: text('example_en'),
    exampleFr: text('example_fr'),

    // Spaced repetition state, as computed by ts-fsrs (see src/features/srs).
    dueAt: integer('due_at', { mode: 'timestamp_ms' }).notNull(),
    lastReviewAt: integer('last_review_at', { mode: 'timestamp_ms' }),
    stability: real('stability').notNull().default(0),
    stabilityFast: real('stability_fast').notNull().default(0),
    difficulty: real('difficulty').notNull().default(0),
    /** 0 new, 1 learning, 2 review, 3 relearning */
    state: integer('state').notNull().default(0),
    scheduleStatus: text('schedule_status', { enum: ['new', 'learning', 'review'] })
      .notNull()
      .default('new'),
    scheduledDays: real('scheduled_days').notNull().default(0),
    learningStep: integer('learning_step').notNull().default(0),
    reps: integer('reps').notNull().default(0),
    lapses: integer('lapses').notNull().default(0),
  },
  (table) => [
    // The review screen asks "which cards of this deck are due?" all the time.
    index('cards_deck_due_idx').on(table.deckId, table.dueAt),
    // Downloading a deck twice must not create duplicates.
    uniqueIndex('cards_deck_hangul_idx').on(table.deckId, table.hangul),
  ],
);

export const reviews = sqliteTable(
  'reviews',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    cardId: integer('card_id')
      .notNull()
      .references(() => cards.id, { onDelete: 'cascade' }),
    /** 1 again, 2 hard, 3 good, 4 easy */
    rating: integer('rating').notNull(),
    exercise: text('exercise', { enum: ['flip', 'typing'] }).notNull(),
    reviewedAt: integer('reviewed_at', { mode: 'timestamp_ms' }).notNull(),
    /** Local calendar day (YYYY-MM-DD), so the streak does not depend on time zones. */
    day: text('day').notNull(),
  },
  (table) => [index('reviews_day_idx').on(table.day)],
);

export const decksRelations = relations(decks, ({ many }) => ({ cards: many(cards) }));
export const cardsRelations = relations(cards, ({ one, many }) => ({
  deck: one(decks, { fields: [cards.deckId], references: [decks.id] }),
  reviews: many(reviews),
}));
export const reviewsRelations = relations(reviews, ({ one }) => ({
  card: one(cards, { fields: [reviews.cardId], references: [cards.id] }),
}));

export type Deck = typeof decks.$inferSelect;
export type Card = typeof cards.$inferSelect;
export type NewCard = typeof cards.$inferInsert;
export type Review = typeof reviews.$inferSelect;
