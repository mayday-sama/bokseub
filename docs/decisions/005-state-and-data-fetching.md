# 005. State: no global store for data

## Choice

Each kind of state has its own tool:

| State | Tool |
| --- | --- |
| Words, decks, reviews (local, persistent) | SQLite + Drizzle `useLiveQuery` |
| Remote catalog (network) | TanStack Query |
| Preferences | Zustand + MMKV |
| Screen state (current card, typed answer) | `useState` |

## Why

- The database is already the source of truth for words. Copying it into a Redux or
  Zustand store would mean keeping two copies in sync.
- TanStack Query handles what network code always needs: loading and error states,
  retries, caching. The catalog list is cached for an hour.
- Zustand is a few lines for a handful of preferences, with selectors so a screen only
  re-renders when the value it reads changes.

## Alternatives

Redux Toolkit is common in larger apps; here it would add boilerplate without solving a
problem the tools above do not already solve.
