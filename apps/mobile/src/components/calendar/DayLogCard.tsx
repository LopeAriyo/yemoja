import type { DayLog } from '@yemoja/contract';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Droplet } from '@/components/ui/Droplet';
import { Face, isMood } from '@/components/ui/Face';
import { Glyph } from '@/components/ui/Glyph';
import { formatShort, formatWeekday } from '@/lib/format';
import { useColours } from '@/theme/ThemeProvider';

export function DayLogCard({ log }: { log: DayLog }) {
  const router = useRouter();
  const colours = useColours();
  const { date, flow, mood, title, details, hasTyped, hasVoice } = log;
  const [day, month] = formatShort(date).split(' ');

  return (
    <Pressable
      role="button"
      aria-label={[
        formatWeekday(date),
        title,
        ...details,
        hasTyped && 'Typed entry',
        hasVoice && 'Voice entry',
      ]
        .filter(Boolean)
        .join('. ')}
      onPress={() => router.push({ pathname: '/day', params: { date } })}
      className="flex-row items-start gap-3 active:opacity-80">
      <View className="w-11 items-center pt-3">
        <Text className="type-h1 text-ink" maxFontSizeMultiplier={1.2}>
          {day}
        </Text>
        <Text className="type-caption text-ink">{month}</Text>
      </View>
      <View className="flex-1 gap-2 rounded-3xl bg-surface p-4">
        <View className="flex-row items-center justify-between gap-3">
          <Text className="type-body-strong shrink text-ink">{title}</Text>
          <View className="flex-row items-center gap-2">
            {flow && <Droplet flow={flow} size={32} />}
            {isMood(mood) && <Face mood={mood} size={28} />}
          </View>
        </View>
        {details.length > 0 && (
          <Text className="type-small text-ink" numberOfLines={3}>
            {details.join('  ·  ')}
          </Text>
        )}
        {(hasTyped || hasVoice) && (
          <View className="flex-row gap-3">
            {hasTyped && <Glyph name="keyboard" size={20} color={colours.muted} />}
            {hasVoice && <Glyph name="mic" size={20} color={colours.muted} />}
          </View>
        )}
      </View>
    </Pressable>
  );
}
