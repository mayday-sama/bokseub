/**
 * Hangul syllable decomposition.
 *
 * Every precomposed syllable (가 to 힣) is built from three parts:
 * an initial consonant, a vowel and an optional final consonant (batchim).
 * Unicode lays them out in order, so the parts can be computed with arithmetic:
 *
 *   code = 0xAC00 + (initial * 21 + vowel) * 28 + final
 */

const SYLLABLE_BASE = 0xac00;
const SYLLABLE_LAST = 0xd7a3;
const VOWEL_COUNT = 21;
const FINAL_COUNT = 28;

// prettier-ignore
export const INITIALS = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
] as const;

// prettier-ignore
export const VOWELS = [
  'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ',
  'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ',
] as const;

/** Index 0 means "no final consonant". */
// prettier-ignore
export const FINALS = [
  '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ',
  'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
] as const;

export type Syllable = {
  initial: string;
  vowel: string;
  /** Empty string when the syllable has no final consonant. */
  final: string;
};

export function isHangulSyllable(char: string): boolean {
  const code = char.codePointAt(0);
  return code !== undefined && code >= SYLLABLE_BASE && code <= SYLLABLE_LAST;
}

/** Returns the three parts of a syllable, or null for any other character. */
export function decompose(char: string): Syllable | null {
  if (!isHangulSyllable(char)) return null;
  const offset = char.codePointAt(0)! - SYLLABLE_BASE;
  const final = offset % FINAL_COUNT;
  const vowel = Math.floor(offset / FINAL_COUNT) % VOWEL_COUNT;
  const initial = Math.floor(offset / (FINAL_COUNT * VOWEL_COUNT));
  return { initial: INITIALS[initial], vowel: VOWELS[vowel], final: FINALS[final] };
}

/** Builds a syllable back from its parts. Returns null if a part is not valid. */
export function compose({ initial, vowel, final }: Syllable): string | null {
  const i = INITIALS.indexOf(initial as (typeof INITIALS)[number]);
  const v = VOWELS.indexOf(vowel as (typeof VOWELS)[number]);
  const f = FINALS.indexOf(final as (typeof FINALS)[number]);
  if (i < 0 || v < 0 || f < 0) return null;
  return String.fromCodePoint(SYLLABLE_BASE + (i * VOWEL_COUNT + v) * FINAL_COUNT + f);
}
