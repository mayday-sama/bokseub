import { currentStreak, longestStreak, toDayKey } from '../streak';

// Months are 0-based in the Date constructor: 11 is December.
const today = new Date(2026, 11, 14, 9, 0);

describe('toDayKey', () => {
  it('uses the local calendar day', () => {
    expect(toDayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('currentStreak', () => {
  it('is 0 without reviews', () => {
    expect(currentStreak([], today)).toBe(0);
  });

  it('counts consecutive days ending today', () => {
    expect(currentStreak(['2026-12-12', '2026-12-13', '2026-12-14'], today)).toBe(3);
  });

  it('stays alive when today has no review yet', () => {
    expect(currentStreak(['2026-12-12', '2026-12-13'], today)).toBe(2);
  });

  it('breaks after a full day without reviews', () => {
    expect(currentStreak(['2026-12-11', '2026-12-12'], today)).toBe(0);
  });

  it('crosses month and year boundaries', () => {
    const newYear = new Date(2027, 0, 1);
    expect(currentStreak(['2026-12-30', '2026-12-31', '2027-01-01'], newYear)).toBe(3);
  });
});

describe('longestStreak', () => {
  it('finds the longest run, ignoring duplicates and order', () => {
    const days = [
      '2026-12-01',
      '2026-12-03',
      '2026-12-02',
      '2026-12-02',
      '2026-12-10',
      '2026-12-11',
    ];
    expect(longestStreak(days)).toBe(3);
  });
});
