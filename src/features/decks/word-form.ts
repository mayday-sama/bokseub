import { z } from 'zod';

/** Precomposed Hangul syllables, plus spaces and simple punctuation. */
const HANGUL_TEXT = /^[가-힣\s.,!?~-]+$/;

/**
 * Validation rules for the "add a word" form. The messages are i18n keys,
 * translated when the error is shown, so the schema stays language-free.
 */
export const wordFormSchema = z.object({
  hangul: z.string().trim().min(1, 'word.errors.required').regex(HANGUL_TEXT, 'word.errors.hangul'),
  romanization: z.string().trim().min(1, 'word.errors.required'),
  meaningEn: z.string().trim().min(1, 'word.errors.required'),
  meaningFr: z.string().trim().min(1, 'word.errors.required'),
  exampleKo: z.string().trim(),
  exampleEn: z.string().trim(),
  exampleFr: z.string().trim(),
});

export type WordForm = z.infer<typeof wordFormSchema>;

export const emptyWordForm: WordForm = {
  hangul: '',
  romanization: '',
  meaningEn: '',
  meaningFr: '',
  exampleKo: '',
  exampleEn: '',
  exampleFr: '',
};
