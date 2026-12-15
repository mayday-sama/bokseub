import { View } from 'react-native';

import { Text } from '@/components/ui';
import type { Card } from '@/db/schema';
import { useExample, useMeaning } from '@/hooks/use-localized';
import { useSettings } from '@/stores/settings';

/**
 * Front: the Korean word. The card is one touch target, so buttons do not go in here:
 * a tap on them would also flip the card, and screen readers could not reach them.
 */
export function CardFront({ card }: { card: Card }) {
  const showRomanization = useSettings((s) => s.showRomanization);
  return (
    <>
      <Text variant="korean" className="text-center" accessibilityLanguage="ko-KR">
        {card.hangul}
      </Text>
      {showRomanization ? <Text variant="muted">{card.romanization}</Text> : null}
    </>
  );
}

/** Back: the meaning and the example sentence. */
export function CardBack({ card }: { card: Card }) {
  const meaning = useMeaning();
  const example = useExample();
  const translation = example(card);
  return (
    <>
      <Text variant="heading" className="text-center" accessibilityLanguage="ko-KR">
        {card.hangul}
      </Text>
      <Text variant="title" className="text-center">
        {meaning(card)}
      </Text>
      {card.exampleKo ? (
        <View className="items-center gap-1">
          <Text className="text-center" accessibilityLanguage="ko-KR">
            {card.exampleKo}
          </Text>
          {translation ? (
            <Text variant="caption" className="text-center">
              {translation}
            </Text>
          ) : null}
        </View>
      ) : null}
    </>
  );
}
