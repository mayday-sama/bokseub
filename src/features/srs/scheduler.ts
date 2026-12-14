import { DefaultScheduler, Rating } from 'ts-fsrs';

import type { Card } from '@/db/schema';

/**
 * Thin wrapper around ts-fsrs, so the rest of the app never touches the library directly.
 *
 * FSRS (Free Spaced Repetition Scheduler) estimates, for each card, how stable the
 * memory is and how hard the word is. From that it picks the next review date so that
 * you still have about a 90% chance of remembering the word on that day.
 */

/** The part of a card row that holds its spaced repetition state. */
export type SrsState = Pick<
  Card,
  | 'dueAt'
  | 'lastReviewAt'
  | 'stability'
  | 'stabilityFast'
  | 'difficulty'
  | 'state'
  | 'scheduleStatus'
  | 'scheduledDays'
  | 'learningStep'
  | 'reps'
  | 'lapses'
>;

export const GRADES = ['again', 'hard', 'good', 'easy'] as const;
export type GradeName = (typeof GRADES)[number];

const RATING_BY_GRADE = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
} as const;

/** We pin the model version, so a library update cannot change it silently. */
export type Scheduler = DefaultScheduler<'FSRS-7'>;

/**
 * DefaultScheduler is async because ts-fsrs loads the model lazily.
 * Fuzz adds a little randomness to long intervals so cards learned on the same
 * day do not all come back on the same day. Tests turn it off to stay predictable.
 */
export function createScheduler({ fuzz = true }: { fuzz?: boolean } = {}): Promise<Scheduler> {
  return DefaultScheduler({ version: 'FSRS-7', desiredRetention: 0.9, enableFuzz: fuzz });
}

/** State of a word that was never reviewed: due right away. */
export function newSrsState(now: Date): SrsState {
  return {
    dueAt: now,
    lastReviewAt: null,
    stability: 0,
    stabilityFast: 0,
    difficulty: 0,
    state: 0,
    scheduleStatus: 'new',
    scheduledDays: 0,
    learningStep: 0,
    reps: 0,
    lapses: 0,
  };
}

function toSchedulerCard(cardId: number, srs: SrsState) {
  return {
    cardId: String(cardId),
    dueAt: srs.dueAt,
    lastReviewAt: srs.lastReviewAt,
    stability: srs.stability,
    stabilityFast: srs.stabilityFast,
    difficulty: srs.difficulty,
    state: srs.state as 0 | 1 | 2 | 3,
    scheduleStatus: srs.scheduleStatus,
    scheduledDays: srs.scheduledDays,
    learningStep: srs.learningStep,
    reps: srs.reps,
    lapses: srs.lapses,
  };
}

function fromSchedulerCard(card: ReturnType<Scheduler['review']>['card']): SrsState {
  return {
    dueAt: card.dueAt,
    lastReviewAt: card.lastReviewAt,
    stability: card.stability,
    stabilityFast: card.stabilityFast,
    difficulty: card.difficulty,
    state: card.state,
    scheduleStatus: card.scheduleStatus,
    scheduledDays: card.scheduledDays,
    learningStep: card.learningStep,
    reps: card.reps,
    lapses: card.lapses,
  };
}

/** Computes the new state of a card after an answer. Does not touch the database. */
export function reviewCard(
  scheduler: Scheduler,
  cardId: number,
  srs: SrsState,
  grade: GradeName,
  now: Date,
): SrsState {
  const result = scheduler.review({
    card: toSchedulerCard(cardId, srs),
    grade: RATING_BY_GRADE[grade],
    now,
  });
  return fromSchedulerCard(result.card);
}

/** Next due date for each possible answer, to show "1 min / 10 h / 5 d" on the buttons. */
export function previewDueDates(
  scheduler: Scheduler,
  cardId: number,
  srs: SrsState,
  now: Date,
): Record<GradeName, Date> {
  const result = {} as Record<GradeName, Date>;
  for (const item of scheduler.preview({ card: toSchedulerCard(cardId, srs), now })) {
    const grade = GRADES[item.grade - 1];
    if (grade) result[grade] = item.card.dueAt;
  }
  return result;
}

export type IntervalLabel = { value: number; unit: 'minute' | 'hour' | 'day' | 'month' | 'year' };

/** Rounds the time until a due date to one readable unit. */
export function intervalLabel(from: Date, to: Date): IntervalLabel {
  const minutes = Math.max(1, Math.round((to.getTime() - from.getTime()) / 60_000));
  if (minutes < 60) return { value: minutes, unit: 'minute' };
  const hours = Math.round(minutes / 60);
  if (hours < 24) return { value: hours, unit: 'hour' };
  const days = Math.round(hours / 24);
  if (days < 31) return { value: days, unit: 'day' };
  const months = Math.round(days / 30.4);
  if (months < 12) return { value: months, unit: 'month' };
  return { value: Math.round((days / 365) * 10) / 10, unit: 'year' };
}
