import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { TextInput, View } from 'react-native';

import { Button, Screen, Text } from '@/components/ui';
import { db } from '@/db/client';
import { addUserWord } from '@/features/decks/repository';
import { emptyWordForm, wordFormSchema, type WordForm } from '@/features/decks/word-form';
import i18n from '@/i18n';
import { useScheme } from '@/theme/use-scheme';
import { rgb } from '@/theme/tokens';

type FieldName = keyof WordForm;

function Field({
  control,
  name,
  label,
  optional = false,
  korean = false,
}: {
  control: Control<WordForm>;
  name: FieldName;
  label: string;
  optional?: boolean;
  korean?: boolean;
}) {
  const { t } = useTranslation();
  const scheme = useScheme();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View className="gap-1">
          <Text nativeID={`label-${name}`}>
            {label}
            {optional ? <Text variant="caption">{` (${t('word.optional')})`}</Text> : null}
          </Text>
          <TextInput
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            accessibilityLabelledBy={`label-${name}`}
            accessibilityLabel={label}
            autoCapitalize="none"
            autoCorrect={!korean}
            placeholderTextColor={rgb(scheme, 'muted')}
            testID={`field-${name}`}
            className={`min-h-12 rounded-xl border bg-surface px-4 text-lg text-text ${fieldState.error ? 'border-again' : 'border-border'}`}
          />
          {fieldState.error?.message ? (
            <Text className="text-again" accessibilityLiveRegion="polite">
              {t(fieldState.error.message as 'word.errors.required')}
            </Text>
          ) : null}
        </View>
      )}
    />
  );
}

/**
 * Add a word. React Hook Form keeps the input state without re-rendering the
 * whole form on each key press; Zod (through zodResolver) validates it.
 */
export default function NewWordScreen() {
  const { t } = useTranslation();
  const { control, handleSubmit, setError, formState } = useForm<WordForm>({
    resolver: zodResolver(wordFormSchema),
    defaultValues: emptyWordForm,
  });

  const onSubmit = handleSubmit((values) => {
    const titles = {
      titleEn: i18n.getFixedT('en')('word.myWordsTitle'),
      titleFr: i18n.getFixedT('fr')('word.myWordsTitle'),
      titleKo: i18n.getFixedT('ko')('word.myWordsTitle'),
    };
    const { added } = addUserWord(
      db,
      {
        ...values,
        exampleKo: values.exampleKo || undefined,
        exampleEn: values.exampleEn || undefined,
        exampleFr: values.exampleFr || undefined,
      },
      titles,
    );
    if (!added) {
      setError('hangul', { message: 'word.errors.duplicate' });
      return;
    }
    router.back();
  });

  return (
    <Screen avoidKeyboard>
      <Text variant="muted">{t('word.intro')}</Text>
      <Field control={control} name="hangul" label={t('word.hangul')} korean />
      <Field control={control} name="romanization" label={t('word.romanization')} />
      <Field control={control} name="meaningEn" label={t('word.meaningEn')} />
      <Field control={control} name="meaningFr" label={t('word.meaningFr')} />
      <Field control={control} name="exampleKo" label={t('word.exampleKo')} optional korean />
      <Field control={control} name="exampleEn" label={t('word.exampleEn')} optional />
      <Field control={control} name="exampleFr" label={t('word.exampleFr')} optional />
      <Button
        label={t('word.save')}
        onPress={() => onSubmit()}
        loading={formState.isSubmitting}
        testID="save-word"
      />
    </Screen>
  );
}
