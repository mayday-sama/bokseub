# 002. Offline storage: SQLite with Drizzle, MMKV for preferences

## Choice

- Words, decks and the review log live in SQLite (`expo-sqlite`), accessed through
  Drizzle ORM. The schema is in `src/db/schema.ts`; `drizzle-kit generate` writes the SQL
  migrations in `drizzle/`, which run at startup.
- Small preferences (language, theme, reminder) live in MMKV, through a Zustand store
  with the `persist` middleware.

## Why

- The data is relational (a deck has cards, a card has reviews) and the main questions
  are queries: "cards of this deck due before now", "reviews per day". SQL answers them
  with an index instead of loading everything in memory.
- Drizzle gives typed queries from the schema, with no code generation step and no
  runtime cost. Its `useLiveQuery` hook re-runs a query when its table changes, so
  screens update after a review without manual refresh.
- SQLite writes are synchronous with expo-sqlite, so an import or a review runs in one
  transaction: all or nothing.
- MMKV is a fast synchronous key-value store. Reading the theme at startup must not wait
  for SQLite.

## Alternatives

- AsyncStorage with JSON: fine for preferences, poor for queries on hundreds of cards.
- WatermelonDB or Realm: built for sync, heavier than needed while there is no server.

## Note on web

On web, expo-sqlite runs in a Web Worker and needs `SharedArrayBuffer`, which browsers only
allow on cross-origin isolated pages (`Cross-Origin-Opener-Policy` and
`Cross-Origin-Embedder-Policy` headers). `scripts/serve-web.mjs` sends them for local
testing; a public web demo would need a host that can set them.
