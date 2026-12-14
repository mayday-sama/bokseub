# 003. Spaced repetition with FSRS (ts-fsrs)

## Choice

FSRS-7 through the `ts-fsrs` library (MIT). `src/features/srs/scheduler.ts` wraps it so the
rest of the app never imports the library directly.

## How it works

For each card, FSRS keeps an estimate of memory **stability** (how long the memory lasts)
and **difficulty**. After each answer (again, hard, good, easy) it updates them and picks
the next date so that the chance of still remembering the word that day is about 90%
(`desiredRetention`). A forgotten word comes back in a few minutes; within a session it goes
back to the end of the queue (`session-queue.ts`).

## Why

- FSRS is built into Anki as an option since version 23.10. Its default parameters were
  trained on a large dataset of real Anki reviews, and in the public FSRS benchmark it
  predicts recall better than SM-2, so it can reach the same retention with fewer reviews.
- `ts-fsrs` is maintained by the Open Spaced Repetition organization (the FSRS authors),
  typed, and has no native code.

## Tests

`src/features/srs/__tests__` checks the behaviour that matters to a learner: intervals grow
when a word is remembered, a lapse brings it back soon, the four buttons give four
different dates, and a state read back from SQLite still works.

## Alternatives

- SM-2 (old Anki, SuperMemo 2): simple to write, but fixed rules and more reviews.
- Leitner boxes: easy to explain, too coarse.
