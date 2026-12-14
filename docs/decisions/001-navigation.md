# 001. Navigation with Expo Router and native tabs

## Choice

Expo Router, with file-based routes in `src/app/`. The three main screens are tabs drawn by
the platform (`expo-router/native-tabs`): `UITabBarController` on iOS, Material bottom
navigation on Android. Deck, review, catalog and "add a word" are stack screens on top.

## Why

- Expo Router is built on React Navigation, so the concepts are the same (stack, tabs,
  modals), but routes are files: the URL of every screen is obvious, deep links work
  without extra config, and route params are typed (`typedRoutes`).
- Native tabs look and behave like the system (haptics, accessibility, large titles)
  without imitating them in JavaScript.

## Alternatives

- React Navigation alone: more setup for the same result.
- JavaScript tabs (`Tabs` from expo-router): fully customizable, but not native.
