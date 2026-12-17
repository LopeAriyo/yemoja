import type { Measure } from '@yemoja/contract';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { useColours } from '@/theme/ThemeProvider';

interface NumberFieldProps {
  measure: Measure;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}

/** Steps such as 0.05 leave a trail of decimals behind. */
const tidy = (value: number) => Math.round(value * 100) / 100;

interface StepProps {
  sign: string;
  label: string;
  onPress: () => void;
}

function Step({ sign, label, onPress }: StepProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      className="h-12 w-12 items-center justify-center rounded-full bg-chip active:opacity-70">
      <Text className="font-semibold text-2xl text-ink" maxFontSizeMultiplier={1.4}>
        {sign}
      </Text>
    </Pressable>
  );
}

export function NumberField({ measure, value, onChange }: NumberFieldProps) {
  const { label, unit, min, max, step, start } = measure;
  const colours = useColours();
  // What was typed, kept apart so "36." can become "36.6".
  const [text, setText] = useState(value === undefined ? '' : String(value));
  const isOutside = value !== undefined && (value < min || value > max);

  const set = (next: number) => {
    const kept = tidy(Math.min(max, Math.max(min, next)));
    setText(String(kept));
    onChange(kept);
  };
  const type = (next: string) => {
    const typed = next.replace(',', '.');
    if (!/^\d{0,3}(\.\d{0,2})?$/.test(typed)) return;
    setText(typed);
    onChange(typed === '' || typed === '.' ? undefined : Number(typed));
  };

  return (
    <View className="gap-3">
      <Text className="type-small-strong text-ink">{label}</Text>
      <View className="flex-row items-center gap-2">
        <Step
          sign="−"
          label={`Less, ${label}`}
          // The first press only fills in the usual number.
          onPress={() => set(value === undefined ? start : value - step)}
        />
        <View className="min-w-0 flex-1 justify-center">
          <TextInput
            aria-label={`${label} In ${unit}`}
            value={text}
            onChangeText={type}
            inputMode="decimal"
            placeholder={String(start)}
            placeholderTextColor={colours.placeholder}
            className="h-12 w-full rounded-full bg-field pl-4 pr-14 font-semibold text-lg text-on-field"
            maxFontSizeMultiplier={1.2}
          />
          <View className="absolute right-4" pointerEvents="none">
            <Text className="type-small text-on-field" maxFontSizeMultiplier={1.2}>
              {unit}
            </Text>
          </View>
        </View>
        <Step
          sign="+"
          label={`More, ${label}`}
          onPress={() => set(value === undefined ? start : value + step)}
        />
      </View>
      {isOutside && (
        <Text role="alert" className="type-small text-error">
          This should be between {min} and {max} {unit}
        </Text>
      )}
    </View>
  );
}
