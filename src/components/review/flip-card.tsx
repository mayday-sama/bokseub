import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Text } from '@/components/ui';

/** How far (in points) the card must travel, or how fast, to count as a swipe. */
const SWIPE_DISTANCE = 120;
const SWIPE_VELOCITY = 600;

export type SwipeDirection = 'left' | 'right';

/**
 * A card that flips on tap and can be swiped once flipped.
 *
 * Everything that moves runs on the UI thread with Reanimated "shared values":
 * the finger position updates the card at 60 fps without going through React.
 * Only the final result (flip, swipe) is sent back to JavaScript with scheduleOnRN.
 *
 * Screen reader users cannot swipe a custom view, so the screen also shows
 * regular buttons; the card itself can be flipped with a double tap.
 */
export function FlipCard({
  front,
  back,
  flipped,
  onFlip,
  onSwipe,
  accessibilityLabel,
}: {
  front: ReactNode;
  back: ReactNode;
  flipped: boolean;
  onFlip: () => void;
  onSwipe: (direction: SwipeDirection) => void;
  /** What a screen reader says: the visible side's content. */
  accessibilityLabel: string;
}) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const rotation = useSharedValue(flipped ? 180 : 0);
  const translateX = useSharedValue(0);
  const startX = useSharedValue(0);

  useEffect(() => {
    rotation.value = withTiming(flipped ? 180 : 0, { duration: reduceMotion ? 0 : 350 });
  }, [flipped, reduceMotion, rotation]);

  const tap = useTapGesture({
    onActivate: () => {
      scheduleOnRN(onFlip);
    },
  });

  const pan = usePanGesture({
    enabled: flipped,
    // Only horizontal moves start a swipe, so vertical scrolling stays possible.
    activeOffsetX: [-15, 15],
    onBegin: (event) => {
      startX.value = event.absoluteX;
    },
    onUpdate: (event) => {
      translateX.value = event.translationX;
    },
    onDeactivate: (event) => {
      // translationX restarts from 0 when the gesture activates. On a quick swipe, or when
      // the phone is busy, most of the move can happen before that: measure it ourselves,
      // from where the finger touched the screen.
      const travel = event.absoluteX - startX.value;
      const far = Math.abs(travel) > SWIPE_DISTANCE;
      const fast = Math.abs(event.velocityX) > SWIPE_VELOCITY;
      if (far || fast) {
        const direction: SwipeDirection = travel > 0 ? 'right' : 'left';
        translateX.value = withTiming(direction === 'right' ? 600 : -600, { duration: 200 }, () => {
          scheduleOnRN(onSwipe, direction);
        });
      } else {
        translateX.value = withSpring(0);
      }
    },
  });

  const gesture = useCompetingGestures(pan, tap);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { rotateZ: `${translateX.value / 25}deg` }],
  }));

  // Each face turns around the vertical axis and hides itself past 90 degrees.
  const frontStyle = useAnimatedStyle(() => ({
    opacity: rotation.value < 90 ? 1 : 0,
    transform: [{ perspective: 1000 }, { rotateY: `${rotation.value}deg` }],
  }));
  const backStyle = useAnimatedStyle(() => ({
    opacity: rotation.value >= 90 ? 1 : 0,
    transform: [{ perspective: 1000 }, { rotateY: `${rotation.value - 180}deg` }],
  }));

  // Labels that fade in while swiping, to show which grade will be given.
  const againHint = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_DISTANCE, 0], [1, 0], 'clamp'),
  }));
  const goodHint = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_DISTANCE], [0, 1], 'clamp'),
  }));

  // NativeWind classes go on plain Views; Animated.Views only get animated styles.
  const face =
    'flex-1 items-center justify-center gap-3 rounded-card border border-border bg-surface p-6';

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[styles.card, containerStyle]}
        accessible
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={flipped ? undefined : t('review.flipCard')}
        onAccessibilityTap={onFlip}
        testID="flip-card"
      >
        <Animated.View
          style={[StyleSheet.absoluteFill, frontStyle]}
          pointerEvents={flipped ? 'none' : 'auto'}
        >
          <View className={face}>{front}</View>
        </Animated.View>
        <Animated.View
          style={[StyleSheet.absoluteFill, backStyle]}
          pointerEvents={flipped ? 'auto' : 'none'}
        >
          <View className={face}>{back}</View>
        </Animated.View>
        <Animated.View style={[styles.hintLeft, againHint]} pointerEvents="none">
          <View className="rounded-lg border-2 border-again px-3 py-1">
            <Text className="font-bold text-again">{t('review.grade.again')}</Text>
          </View>
        </Animated.View>
        <Animated.View style={[styles.hintRight, goodHint]} pointerEvents="none">
          <View className="rounded-lg border-2 border-good px-3 py-1">
            <Text className="font-bold text-good">{t('review.grade.good')}</Text>
          </View>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: { height: 320, width: '100%' },
  hintLeft: { position: 'absolute', left: 16, top: 16 },
  hintRight: { position: 'absolute', right: 16, top: 16 },
});
