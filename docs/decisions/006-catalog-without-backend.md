# 006. Deck catalog as static files, validated with Zod

## Choice

Extra decks are JSON files in `catalog/`, served by GitHub. The app fetches
`catalog/index.json`, then a deck file when the user taps "Download", checks it with Zod
(`src/features/decks/deck-file.ts`) and stores it in SQLite. After that the deck works
offline.

## Why

- No server to host, pay for or secure, and no personal data leaves the phone.
- Data from the network is never trusted: Zod checks the shape at runtime and gives the
  TypeScript type from the same schema. A broken file shows an error instead of crashing.
- Downloading the same deck again (or a newer version) updates titles and adds new words
  without touching review progress, thanks to a unique index on `(deck_id, hangul)`.

## Data

All words and example sentences were written for this project and are under the MIT
license with the code. The tests in `src/data/__tests__` check every file: valid shape, no
duplicates, Hangul only in the word field, catalog sizes that match.
