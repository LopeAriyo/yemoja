import type { Insights } from '@yemoja/contract';
import { Text, useWindowDimensions, View } from 'react-native';

import { OptionGlyph } from './OptionGlyph';

const SMALLEST = 22;
const LARGEST = 42;

/** By area, so twice the days looks twice as big. */
const sizeOf = (count: number, most: number) =>
  Math.max(SMALLEST, Math.round(LARGEST * Math.sqrt(count / most)));

/**
 * A line through the cycle for each symptom, with a bubble in every phase it
 * was logged in. The biggest bubble is when it shows up most.
 */
export function PhaseGrid({ symptoms, phases }: Pick<Insights, 'symptoms' | 'phases'>) {
  const isNarrow = useWindowDimensions().width < 370;
  const most = Math.max(1, ...symptoms.flatMap(({ counts }) => counts));
  return (
    <View className="gap-4">
      <View className="flex-row" aria-hidden>
        {phases.map((phase) => (
          <Text
            key={phase}
            className={`flex-1 text-center text-ink ${isNarrow ? 'text-[10px]' : 'type-caption-strong'}`}
            numberOfLines={1}
            maxFontSizeMultiplier={1.2}>
            {phase}
          </Text>
        ))}
      </View>
      {symptoms.map(({ id, label, counts }) => (
        <View
          key={id}
          role="img"
          accessible
          aria-label={`${label}. ${phases.map((phase, index) => `${phase}, ${counts[index]} days`).join('. ')}`}
          className="gap-1">
          <View className="flex-row items-center gap-2">
            <OptionGlyph id={id} size={18} />
            <Text className="type-small-strong shrink text-ink">{label}</Text>
          </View>
          <View className="flex-row items-center" style={{ height: LARGEST }}>
            <View className="absolute inset-x-0 h-1 rounded-full bg-inset" />
            {counts.map((count, index) => (
              <View key={phases[index]} className="flex-1 items-center">
                {count > 0 && (
                  <View
                    className="items-center justify-center rounded-full bg-chart-high"
                    style={{ width: sizeOf(count, most), height: sizeOf(count, most) }}>
                    <Text className="type-caption-strong text-on-primary" maxFontSizeMultiplier={1.1}>
                      {count}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
