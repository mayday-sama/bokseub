import type { Card } from '@/db/schema';

import { advanceQueue } from '../session-queue';

const now = new Date('2026-12-14T09:00:00Z');
const card = (id: number, dueInMs = 0) =>
  ({ id, dueAt: new Date(now.getTime() + dueInMs) }) as Card;

describe('advanceQueue', () => {
  it('removes a card that is scheduled for another day', () => {
    const result = advanceQueue([card(1), card(2)], card(1, 3 * 24 * 3_600_000), now);
    expect(result.queue.map((c) => c.id)).toEqual([2]);
    expect(result.finished).toBe(true);
  });

  it('puts a card due in a few minutes back at the end', () => {
    const result = advanceQueue([card(1), card(2)], card(1, 60_000), now);
    expect(result.queue.map((c) => c.id)).toEqual([2, 1]);
    expect(result.finished).toBe(false);
  });

  it('keeps the updated version of the card', () => {
    const answered = card(1, 60_000);
    const result = advanceQueue([card(1)], answered, now);
    expect(result.queue[0]).toBe(answered);
  });
});
