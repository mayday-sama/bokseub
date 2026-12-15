# Bokseup (복습)

An offline Korean vocabulary app with spaced repetition, built with Expo and React Native.

복습 means "review" in Korean. I live in Seoul and study Korean at Sogang University; I built
this app to review my own vocabulary every day, and to learn React Native from end to end.

[한국어 README](README.ko.md)

<p>
  <img src="docs/screenshots/decks.png" width="200" alt="Deck list" />
  <img src="docs/screenshots/review.png" width="200" alt="Review card with the four answer buttons" />
  <img src="docs/screenshots/typing.png" width="200" alt="Typing exercise showing which vowel is wrong" />
  <img src="docs/screenshots/stats-dark.png" width="200" alt="Statistics in Korean and dark mode" />
</p>

<sub>iOS simulator (iPhone 18 Pro). The last one shows the Korean interface in dark mode.</sub>

## Features

- **Spaced repetition** with FSRS, the algorithm built into Anki. Each answer (again, hard,
  good, easy) moves the next review date; the buttons show when the card will come back.
- **Flip cards** with a 3D flip, and swipe left or right to answer.
- **Typing exercise** in Hangul with feedback per syllable part: type 학고 instead of 학교 and
  the app tells you the vowel should be ㅛ, not ㅗ.
- **Pronunciation** with the phone's text-to-speech voice.
- **Works offline.** Everything is stored on the phone in SQLite. Extra decks are downloaded
  once from a catalog of static files.
- **Your own words**, added with a validated form.
- **Statistics**: daily streak, reviews per day, words by status.
- **Daily reminder** with a local notification (no server, no push token).
- **French, English and Korean interface**, light and dark themes, screen reader labels,
  system font sizes and reduced motion.

No account, no tracking, no personal data collected.

## Tech stack

| Need | Choice |
| --- | --- |
| Framework | Expo SDK 58, React Native 0.88 (New Architecture), TypeScript strict |
| Navigation | Expo Router, native tabs |
| Styling | NativeWind (Tailwind CSS), design tokens for light and dark |
| Local database | expo-sqlite + Drizzle ORM, SQL migrations |
| Preferences | Zustand + react-native-mmkv |
| Network | TanStack Query |
| Forms and validation | React Hook Form + Zod |
| Lists | FlashList |
| Animation and gestures | Reanimated 4 + Gesture Handler 3 |
| Spaced repetition | ts-fsrs (FSRS-7) |
| i18n | i18next + react-i18next + expo-localization, typed keys |
| Notifications, speech | expo-notifications, expo-speech |
| Crash reporting | Sentry (off unless a DSN is set) |
| Tests | Jest + React Native Testing Library, Maestro |
| CI and builds | GitHub Actions, EAS Build, EAS Update |

The reasons behind each choice are in [docs/decisions](docs/decisions).

## Architecture

```mermaid
flowchart LR
  Screens["Screens<br/>src/app (Expo Router)"]
  Live["useLiveQuery"]
  Repo["repository.ts<br/>import, review, add word"]
  FSRS["ts-fsrs<br/>scheduler.ts"]
  DB[("SQLite<br/>Drizzle")]
  Query["TanStack Query"]
  Catalog["catalog/*.json<br/>on GitHub"]
  Store["Zustand"]
  MMKV[("MMKV")]

  Screens --> Live --> DB
  Screens --> Repo --> DB
  Repo --> FSRS
  Screens --> Query -->|fetch + Zod| Catalog
  Query -->|importDeck| Repo
  Screens --> Store --> MMKV
```

```
src/
  app/                 Screens. Every file is a route (Expo Router).
    (tabs)/            Decks, Stats, Settings
    deck/[id].tsx      One deck: start a session, browse words
    review/[deckId]    Review session (flip cards or typing)
    catalog.tsx        Download more decks
    word/new.tsx       Add a word
  components/
    ui/                Design system: Text, Button, Surface, Screen, Segmented...
    review/            Flip card, grade buttons, typing exercise
  features/
    hangul/            Syllable decomposition and answer checking (pure, tested)
    srs/               FSRS wrapper and session queue (pure, tested)
    stats/             Streak computation (pure, tested)
    decks/             Repository, live queries, catalog, Zod schemas
    reminders/, speech/
  db/                  Drizzle schema and database client
  i18n/                FR / EN / KO strings, type-checked against English
  stores/              Zustand store for preferences
  theme/               Color tokens shared by Tailwind and JavaScript
drizzle/               Generated SQL migrations
catalog/               Downloadable decks (static JSON)
.maestro/              End-to-end flows
```

Business logic (Hangul, scheduling, streak) is plain TypeScript with no React or database
import, so it is tested without a device.

## Run it locally

You need Node.js 24 or later.

```bash
git clone https://github.com/mayday-sama/bokseub.git
cd bokseub
npm install
cp .env.example .env
```

The app uses native modules (MMKV, Sentry), so it runs in a
[development build](https://docs.expo.dev/develop/development-builds/introduction/), not in
Expo Go.

**iOS simulator** (macOS with Xcode and [CocoaPods](https://cocoapods.org)):

```bash
npx expo run:ios
```

**Android emulator** (Android Studio):

```bash
npx expo run:android
```

**Without Xcode or Android Studio**, build the development client in the cloud with EAS, install
it, then start the dev server:

```bash
npx eas-cli@latest build --profile development --platform android
npx expo start
```

**Web** (for a quick look; expo-sqlite needs cross-origin isolation headers on web):

```bash
npm run web:build
npm run web:serve
```

Then open http://localhost:8082.

**Catalog**: by default the app downloads decks from this repository on GitHub. To test with
local files, run `npm run catalog` and set `EXPO_PUBLIC_CATALOG_URL=http://localhost:8787/`
in `.env` (on a phone, use your computer's LAN address).

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start the Metro dev server |
| `npm test` | Unit and component tests (Jest) |
| `npm run lint` | ESLint with Prettier |
| `npm run typecheck` | TypeScript, no emit |
| `npm run e2e` | Maestro flows (needs a running build on a simulator) |
| `npm run db:generate` | Write a SQL migration after a schema change |
| `npm run catalog` | Serve `catalog/` locally |
| `npm run web:build`, `web:serve` | Export and serve the web build |

## Tests

- **Logic**: Hangul decomposition (all 11,172 syllables round-trip), answer alignment,
  FSRS behaviour, session queue, streak across months and years.
- **Data**: every deck file is checked with the same Zod schema the app uses.
- **Components**: typing exercise and grade buttons, queried by role and accessible name
  like a screen reader would.
- **End to end**: three Maestro flows in `.maestro/` (review a card, typing feedback, form
  validation). They expect the device language to be English.

CI runs lint, typecheck, tests and a bundle export for iOS, Android and web on every push.

## Release

`eas.json` defines three profiles: `development` (dev client, simulator build on iOS),
`preview` (internal builds, an APK on Android) and `production` (store builds with automatic build numbers). Over-the-air
updates use EAS Update channels of the same names; run `npx eas-cli@latest update:configure`
once after `eas init` to link the project.

Sentry is off by default. Set `EXPO_PUBLIC_SENTRY_DSN` to turn it on, and `SENTRY_AUTH_TOKEN`
as an EAS secret to upload source maps.

## Vocabulary

The 80 words and example sentences (40 built in, 2 downloadable decks of 20) were written for
this project from TOPIK I level vocabulary. Romanization follows the official Revised
Romanization of Korean. They are under the same MIT license as the code. Corrections are
welcome.

## License

[MIT](LICENSE). Made by Mehdi Dalil in Seoul.
