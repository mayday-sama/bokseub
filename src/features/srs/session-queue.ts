import type { Card } from '@/db/schema';

/** A card due again within this delay comes back in the same session. */
export const RELEARN_WINDOW_MS = 15 * 60_000;

/**
 * Takes the card at the head of the queue out, after it was answered.
 * If the scheduler wants to see it again in a few minutes (a forgotten or
 * new word in its learning steps), it goes back to the end of the queue,
 * like in Anki. Returns the new queue and whether the card is finished.
 */
export function advanceQueue(
  queue: Card[],
  answered: Card,
  now: Date,
): { queue: Card[]; finished: boolean } {
  const rest = queue.slice(1);
  const comesBackSoon = answered.dueAt.getTime() - now.getTime() < RELEARN_WINDOW_MS;
  return comesBackSoon
    ? { queue: [...rest, answered], finished: false }
    : { queue: rest, finished: true };
}
