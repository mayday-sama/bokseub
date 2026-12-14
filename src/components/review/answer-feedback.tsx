import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '@/components/ui';
import type { AnswerCheck, CharResult } from '@/features/hangul/check-answer';

const CHAR_STYLES: Record<CharResult['kind'], string> = {
  correct: 'bg-good/20 border-good',
  wrong: 'bg-again/20 border-again',
  missing: 'bg-hard/20 border-hard border-dashed',
  extra: 'bg-again/10 border-again border-dashed',
};

/**
 * Shows the answer syllable by syllable, colored, then one line per mistake
 * ("교: the vowel is ㅛ, you typed ㅗ").
 */
export function AnswerFeedback({ result }: { result: AnswerCheck }) {
  const { t } = useTranslation();

  const lines = result.chars.flatMap((char): string[] => {
    switch (char.kind) {
      case 'correct':
        return [];
      case 'missing':
        return [t('typing.missing', { syllable: char.expected })];
      case 'extra':
        return [t('typing.extra', { char: char.given })];
      case 'wrong':
        if (char.parts.length === 0) {
          return [t('typing.otherChar', { expected: char.expected, given: char.given })];
        }
        return char.parts.map((diff) =>
          t('typing.partDiff', {
            syllable: char.expected,
            part: t(`typing.part.${diff.part}`),
            expected: diff.expected || t('typing.none'),
            given: diff.given || t('typing.none'),
          }),
        );
    }
  });

  return (
    <View className="gap-3">
      <View className="flex-row flex-wrap justify-center gap-1" accessibilityElementsHidden>
        {result.chars.map((char, index) => (
          <View
            key={index}
            className={`min-w-10 items-center rounded-lg border px-2 py-1 ${CHAR_STYLES[char.kind]}`}
          >
            <Text variant="heading">{char.kind === 'extra' ? char.given : char.expected}</Text>
          </View>
        ))}
      </View>
      {lines.map((line, index) => (
        <Text key={index} className="text-center">
          {line}
        </Text>
      ))}
    </View>
  );
}
