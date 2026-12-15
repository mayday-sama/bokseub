# 004. Card animations with Reanimated and Gesture Handler

## Choice

The review card (`src/components/review/flip-card.tsx`) flips on tap and can be swiped
left (again) or right (good). Reanimated drives the animation, Gesture Handler v3 the
gestures (`usePanGesture`, `useTapGesture`, `useCompetingGestures`).

## Why

- The finger position is stored in a Reanimated shared value and read by
  `useAnimatedStyle` on the UI thread. The card follows the finger at the screen's frame
  rate even if JavaScript is busy, because React does not re-render during the gesture.
- Only the result (the card was swiped right) goes back to JavaScript, with
  `scheduleOnRN`.
- The pan gesture only starts after 15 points of horizontal movement, so a tap stays a tap.
- The swipe distance is measured from where the finger touched the screen, not with
  `translationX`, which restarts from 0 when the gesture activates. On iOS a quick swipe can
  be over before that, and it was then counted as no movement at all.

## Accessibility

A screen reader cannot perform a custom swipe. The screen always shows regular buttons
("Show answer", then the four grades), the card has a label with its content, and the
flip animation is skipped when the system "reduce motion" setting is on
(`useReducedMotion`).

The listen button sits below the card, not inside it. The card is a single touch target, so a
button inside it would also flip the card, and VoiceOver could not reach it.

## Note

NativeWind classes are not applied to `Animated.View`, so Tailwind styles sit on plain
inner views and animated views only get animated styles.
