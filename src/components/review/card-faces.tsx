import { View } from 'react-native';

import { IconButton, Text } from '@/components/ui';
import type { Card } from '@/db/schema';
import { speakKorean } from '@/features/speech/speak';
import { useExample, useMeaning } from '@/hooks/use-localized';
import { useSettings } from '@/stores/settings';
import { useTranslation } from 'react-i18next';

/** Front: the Korean word, with a button to hear it. */
export function CardFront({ card }: { card: Card }) {
  const { t } = useTranslation();
  const showRomanization = useSettings((s) => s.showRomanization);
  return (
    <>
      <Text variant="korean" className="text-center" accessibilityLanguage="ko-KR">
        {card.hangul}
      </Text>
      {showRomanization ? <Text variant="muted">{card.romanization}</Text> : null}
      <IconButton
        icon="volume-high"
        accessibilityLabel={t('deck.listen', { word: card.hangul })}
        onPress={() => speakKorean(card.hangul)}
      />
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
