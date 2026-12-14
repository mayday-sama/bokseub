import { fireEvent, render, screen } from '@testing-library/react-native';

import type { Card } from '@/db/schema';
import { newSrsState } from '@/features/srs/scheduler';

import { TypingExercise } from '../typing-exercise';

const card: Card = {
  id: 1,
  deckId: 'test',
  hangul: '학교',
  romanization: 'hakgyo',
  meaningEn: 'school',
  meaningFr: 'école',
  exampleKo: null,
  exampleEn: null,
  exampleFr: null,
  ...newSrsState(new Date()),
};

describe('TypingExercise', () => {
  it('shows the meaning and keeps "Check" disabled until something is typed', async () => {
    await render(<TypingExercise card={card} onDone={jest.fn()} />);
    expect(screen.getByText('school')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Check' })).toBeDisabled();
  });

  it('grades a right answer as "good"', async () => {
    const onDone = jest.fn();
    await render(<TypingExercise card={card} onDone={onDone} />);
    await fireEvent.changeText(screen.getByTestId('typing-input'), '학교');
    await fireEvent.press(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByText('Correct!')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Next' }));
    expect(onDone).toHaveBeenCalledWith('good');
  });

  it('explains which part of the syllable is wrong, then grades "again"', async () => {
    const onDone = jest.fn();
    await render(<TypingExercise card={card} onDone={onDone} />);
    await fireEvent.changeText(screen.getByTestId('typing-input'), '학고');
    await fireEvent.press(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByText('교: the vowel is ㅛ, you typed ㅗ')).toBeOnTheScreen();
    expect(screen.getByText('Answer: 학교')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Next' }));
    expect(onDone).toHaveBeenCalledWith('again');
  });
});
