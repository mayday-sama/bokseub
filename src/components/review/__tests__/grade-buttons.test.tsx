import { fireEvent, render, screen } from '@testing-library/react-native';

import { GradeButtons } from '../grade-buttons';

const now = new Date('2026-12-14T09:00:00Z');
const later = (minutes: number) => new Date(now.getTime() + minutes * 60_000);

describe('GradeButtons', () => {
  const dueDates = {
    again: later(1),
    hard: later(600),
    good: later(4 * 1440),
    easy: later(60 * 1440),
  };

  it('labels each button with its grade and next interval, for screen readers too', async () => {
    await render(<GradeButtons dueDates={dueDates} now={now} onGrade={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Again, next review in 1 min' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Hard, next review in 10 h' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Good, next review in 4 d' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Easy, next review in 2 mo' })).toBeOnTheScreen();
  });

  it('reports the chosen grade', async () => {
    const onGrade = jest.fn();
    await render(<GradeButtons dueDates={dueDates} now={now} onGrade={onGrade} />);
    await fireEvent.press(screen.getByRole('button', { name: /^Good/ }));
    expect(onGrade).toHaveBeenCalledWith('good');
  });
});
