/**
 * A "day" is the user's local calendar day, written as YYYY-MM-DD.
 * We work with local dates on purpose: reviewing at 23:30 in Seoul must
 * count for that evening, not for the UTC day.
 */
export function toDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Same day, shifted by a number of days. Using the Date constructor keeps DST changes safe. */
function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/**
 * Number of consecutive days with at least one review, ending today.
 * If nothing was reviewed yet today, the streak is still alive when
 * yesterday counts: it only breaks after a full day without reviews.
 */
export function currentStreak(reviewDays: Iterable<string>, today: Date): number {
  const days = new Set(reviewDays);
  let cursor = days.has(toDayKey(today)) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(toDayKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/** Longest run of consecutive review days ever. */
export function longestStreak(reviewDays: Iterable<string>): number {
  const sorted = [...new Set(reviewDays)].sort();
  let best = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of sorted) {
    const [y, m, d] = day.split('-').map(Number);
    const isNextDay =
      previous !== null && toDayKey(addDays(new Date(y, m - 1, d), -1)) === previous;
    run = isNextDay ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}
