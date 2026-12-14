import { Pressable, View } from 'react-native';

import { Text } from './text';

/**
 * A row of mutually exclusive options (like a radio group).
 * Screen readers announce each option as a radio button with its checked state.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
}) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      className="flex-row flex-wrap gap-2"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            className={`min-h-11 justify-center rounded-full border px-4 ${selected ? 'border-primary bg-primary' : 'border-border bg-surface'}`}
          >
            <Text className={selected ? 'font-semibold text-on-primary' : 'text-text'}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
