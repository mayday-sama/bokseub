import {
  createScheduler,
  intervalLabel,
  newSrsState,
  previewDueDates,
  reviewCard,
  type Scheduler,
} from '../scheduler';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const now = new Date('2026-12-14T09:00:00Z');

let scheduler: Scheduler;
beforeAll(async () => {
  scheduler = await createScheduler({ fuzz: false });
});

describe('reviewCard', () => {
  it('brings a forgotten new card back within minutes', () => {
    const next = reviewCard(scheduler, 1, newSrsState(now), 'again', now);
    expect(next.dueAt.getTime() - now.getTime()).toBeLessThanOrEqual(10 * MINUTE);
    expect(next.scheduleStatus).toBe('learning');
    expect(next.reps).toBe(1);
  });

  it('orders intervals: again < hard < good < easy', () => {
    const due = (['again', 'hard', 'good', 'easy'] as const).map((grade) =>
      reviewCard(scheduler, 1, newSrsState(now), grade, now).dueAt.getTime(),
    );
    expect([...due].sort((a, b) => a - b)).toEqual(due);
    expect(new Set(due).size).toBe(4);
  });

  it('grows the interval each time a card is remembered', () => {
    let srs = newSrsState(now);
    let time = now;
    const intervals: number[] = [];
    for (let i = 0; i < 4; i++) {
      const next = reviewCard(scheduler, 1, srs, 'good', time);
      intervals.push(next.dueAt.getTime() - time.getTime());
      time = next.dueAt;
      srs = next;
    }
    for (let i = 1; i < intervals.length; i++) {
      expect(intervals[i]).toBeGreaterThan(intervals[i - 1]);
    }
    expect(srs.scheduleStatus).toBe('review');
  });

  it('counts a lapse when a known card is forgotten', () => {
    const learned = reviewCard(scheduler, 1, newSrsState(now), 'good', now);
    const forgotten = reviewCard(scheduler, 1, learned, 'again', learned.dueAt);
    expect(forgotten.lapses).toBe(1);
    expect(forgotten.dueAt.getTime() - learned.dueAt.getTime()).toBeLessThan(DAY);
  });

  it('works from a state read back from the database (plain values)', () => {
    const learned = reviewCard(scheduler, 1, newSrsState(now), 'good', now);
    const fromDb = JSON.parse(JSON.stringify(learned));
    fromDb.dueAt = new Date(fromDb.dueAt);
    fromDb.lastReviewAt = new Date(fromDb.lastReviewAt);
    expect(() => reviewCard(scheduler, 1, fromDb, 'good', fromDb.dueAt)).not.toThrow();
  });
});

describe('previewDueDates', () => {
  it('matches what reviewCard would do for each grade', () => {
    const srs = newSrsState(now);
    const preview = previewDueDates(scheduler, 1, srs, now);
    expect(preview.good).toEqual(reviewCard(scheduler, 1, srs, 'good', now).dueAt);
    expect(preview.again).toEqual(reviewCard(scheduler, 1, srs, 'again', now).dueAt);
  });
});

describe('intervalLabel', () => {
  const at = (ms: number) => new Date(now.getTime() + ms);
  it.each([
    [30_000, { value: 1, unit: 'minute' }],
    [10 * MINUTE, { value: 10, unit: 'minute' }],
    [5 * 60 * MINUTE, { value: 5, unit: 'hour' }],
    [4.8 * DAY, { value: 5, unit: 'day' }],
    [62 * DAY, { value: 2, unit: 'month' }],
    [500 * DAY, { value: 1.4, unit: 'year' }],
  ])('formats %d ms', (ms, expected) => {
    expect(intervalLabel(now, at(ms))).toEqual(expected);
  });
});
