import type { Trend } from '@yemoja/contract';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Disclosure } from '@/components/ui/Disclosure';
import { formatShort } from '@/lib/format';

import { LineChart } from './LineChart';

/** Sleep is a category with its own icon. The others are named after theirs. */
const toGlyph = (id: string) => (id === 'sleep_hours' ? 'sleep' : id);

/** Closed until asked for, because not everyone wants to see their weight. */
export function TrendCard({ trend, isCurrent }: { trend: Trend; isCurrent: boolean }) {
  const { id, label, summary, unit, days } = trend;
  const [isOpen, setIsOpen] = useState(false);
  const values = days.flatMap(({ value }) => (value === null ? [] : [value]));
  const min = Math.min(...values);
  const max = Math.max(...values);

  return (
    <Disclosure
      id={toGlyph(id)}
      label={label}
      summary={summary}
      isOpen={isOpen}
      onToggle={() => setIsOpen(!isOpen)}>
      <LineChart
        label={`${label} over ${days.length} days of this cycle. Logged on ${values.length}, between ${min} and ${max} ${unit}`}
        values={days.map(({ value }) => value)}
        min={min}
        max={max}
        guides={[
          { value: max, label: `${max} ${unit}` },
          ...(min === max ? [] : [{ value: min, label: `${min} ${unit}` }]),
        ]}
        height={150}
      />
      <View className="flex-row justify-between" aria-hidden>
        <Text className="type-caption text-muted">{formatShort(days[0]!.date)}</Text>
        <Text className="type-caption text-muted">
          {isCurrent ? 'Today' : formatShort(days.at(-1)!.date)}
        </Text>
      </View>
    </Disclosure>
  );
}
