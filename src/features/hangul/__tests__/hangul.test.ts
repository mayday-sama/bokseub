import { checkAnswer, normalizeAnswer } from '../check-answer';
import { compose, decompose, isHangulSyllable } from '../jamo';

describe('decompose', () => {
  it('splits a syllable without final consonant', () => {
    expect(decompose('가')).toEqual({ initial: 'ㄱ', vowel: 'ㅏ', final: '' });
  });

  it('splits a syllable with a double final consonant', () => {
    expect(decompose('값')).toEqual({ initial: 'ㄱ', vowel: 'ㅏ', final: 'ㅄ' });
  });

  it('handles the first and last syllables of the Unicode block', () => {
    expect(decompose('가')?.initial).toBe('ㄱ');
    expect(decompose('힣')).toEqual({ initial: 'ㅎ', vowel: 'ㅣ', final: 'ㅎ' });
  });

  it('returns null for anything that is not a precomposed syllable', () => {
    expect(decompose('a')).toBeNull();
    expect(decompose('ㄱ')).toBeNull();
    expect(decompose(' ')).toBeNull();
    expect(isHangulSyllable('?')).toBe(false);
  });
});

describe('compose', () => {
  it('is the inverse of decompose for every syllable', () => {
    for (let code = 0xac00; code <= 0xd7a3; code++) {
      const char = String.fromCodePoint(code);
      expect(compose(decompose(char)!)).toBe(char);
    }
  });

  it('rejects invalid parts', () => {
    expect(compose({ initial: 'ㄳ', vowel: 'ㅏ', final: '' })).toBeNull();
  });
});

describe('normalizeAnswer', () => {
  it('joins decomposed jamo and tidies spaces', () => {
    const decomposed = '한국어'.normalize('NFD');
    expect(normalizeAnswer(`  ${decomposed}   공부  `)).toBe('한국어 공부');
  });
});

describe('checkAnswer', () => {
  it('accepts the exact word', () => {
    expect(checkAnswer('학교', '학교').isCorrect).toBe(true);
  });

  it('points at the wrong vowel', () => {
    const result = checkAnswer('학교', '학고');
    expect(result.isCorrect).toBe(false);
    expect(result.chars).toEqual([
      { kind: 'correct', expected: '학' },
      {
        kind: 'wrong',
        expected: '교',
        given: '고',
        parts: [{ part: 'vowel', expected: 'ㅛ', given: 'ㅗ' }],
      },
    ]);
  });

  it('points at a missing part of a double final consonant', () => {
    const [char] = checkAnswer('값', '갑').chars;
    expect(char).toEqual({
      kind: 'wrong',
      expected: '값',
      given: '갑',
      parts: [{ part: 'final', expected: 'ㅄ', given: 'ㅂ' }],
    });
  });

  it('marks a forgotten syllable as missing without shifting the rest', () => {
    const { chars } = checkAnswer('도서관', '도관');
    expect(chars.map((c) => c.kind)).toEqual(['correct', 'missing', 'correct']);
  });

  it('marks an extra syllable', () => {
    const { chars } = checkAnswer('사과', '사과요');
    expect(chars.map((c) => c.kind)).toEqual(['correct', 'correct', 'extra']);
  });

  it('treats an empty answer as all missing', () => {
    const result = checkAnswer('물', '');
    expect(result.isCorrect).toBe(false);
    expect(result.chars).toEqual([{ kind: 'missing', expected: '물' }]);
  });

  it('compares non-Hangul characters exactly', () => {
    expect(checkAnswer('TV', 'tv').isCorrect).toBe(false);
  });
});
