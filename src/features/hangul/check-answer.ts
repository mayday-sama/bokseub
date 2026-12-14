import { decompose, type Syllable } from './jamo';

export type PartName = keyof Syllable;

export type PartDiff = { part: PartName; expected: string; given: string };

export type CharResult =
  | { kind: 'correct'; expected: string }
  | { kind: 'wrong'; expected: string; given: string; parts: PartDiff[] }
  | { kind: 'missing'; expected: string }
  | { kind: 'extra'; given: string };

export type AnswerCheck = { isCorrect: boolean; chars: CharResult[] };

const PARTS: PartName[] = ['initial', 'vowel', 'final'];

/** NFC joins decomposed jamo (some keyboards send them), then we tidy spaces. */
export function normalizeAnswer(text: string): string {
  return text.normalize('NFC').trim().replace(/\s+/g, ' ');
}

function partDiffs(expected: string, given: string): PartDiff[] {
  const e = decompose(expected);
  const g = decompose(given);
  if (!e || !g) return [];
  return PARTS.filter((part) => e[part] !== g[part]).map((part) => ({
    part,
    expected: e[part],
    given: g[part],
  }));
}

/**
 * Cost of replacing one character with another. Two syllables that share
 * parts are "cheap" to swap, so the alignment pairs 고 with 교 instead of
 * treating them as one missing and one extra character.
 */
function substitutionCost(expected: string, given: string): number {
  if (expected === given) return 0;
  const diffs = partDiffs(expected, given);
  return diffs.length > 0 ? 0.3 * diffs.length : 1;
}

/**
 * Compares a typed answer with the expected word, character by character.
 * Uses an edit-distance alignment (Levenshtein) so a forgotten or extra
 * syllable does not mark everything after it as wrong.
 */
export function checkAnswer(expectedText: string, givenText: string): AnswerCheck {
  const expected = Array.from(normalizeAnswer(expectedText));
  const given = Array.from(normalizeAnswer(givenText));
  const rows = expected.length + 1;
  const cols = given.length + 1;

  // cost[i][j] = cheapest way to turn expected[0..i) into given[0..j)
  const cost: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let i = 0; i < rows; i++) cost[i][0] = i;
  for (let j = 0; j < cols; j++) cost[0][j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      cost[i][j] = Math.min(
        cost[i - 1][j - 1] + substitutionCost(expected[i - 1], given[j - 1]),
        cost[i - 1][j] + 1, // character missing from the answer
        cost[i][j - 1] + 1, // extra character in the answer
      );
    }
  }

  // Walk back from the end to recover which operation was used at each step.
  const chars: CharResult[] = [];
  let i = expected.length;
  let j = given.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const e = expected[i - 1];
      const g = given[j - 1];
      if (cost[i][j] === cost[i - 1][j - 1] + substitutionCost(e, g)) {
        chars.push(
          e === g
            ? { kind: 'correct', expected: e }
            : { kind: 'wrong', expected: e, given: g, parts: partDiffs(e, g) },
        );
        i--;
        j--;
        continue;
      }
    }
    if (i > 0 && cost[i][j] === cost[i - 1][j] + 1) {
      chars.push({ kind: 'missing', expected: expected[i - 1] });
      i--;
    } else {
      chars.push({ kind: 'extra', given: given[j - 1] });
      j--;
    }
  }
  chars.reverse();

  return { isCorrect: chars.every((c) => c.kind === 'correct'), chars };
}
