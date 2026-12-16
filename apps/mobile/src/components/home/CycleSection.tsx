import type { Cycle } from '@yemoja/contract';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';

import { CycleCard } from '@/components/cycle/CycleCard';
import { CycleWheel } from '@/components/cycle/CycleWheel';
import { Button } from '@/components/ui/Button';
import { formatShort } from '@/lib/format';

const LARGEST_WHEEL = 360;
const SIDE_PADDING = 40;

export function CycleSection({ cycle }: { cycle: Cycle }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [selectedDay, setSelectedDay] = useState(cycle.today);
  const selected = cycle.days[selectedDay - 1];
  if (!selected) return null;

  const date = formatShort(selected.date);
  const isToday = selectedDay === cycle.today;
  const label = isToday
    ? 'Enter today’s data'
    : selectedDay < cycle.today
      ? `Edit ${date}`
      : `Add to ${date}`;

  return (
    <View className="items-center gap-2">
      <View>
        <Text className="type-body-strong text-center text-muted">{selected.phase}</Text>
        <Text className="type-caption text-center text-ink">
          Day {cycle.today} of {cycle.length}
        </Text>
      </View>
      <CycleWheel
        size={Math.min(width - SIDE_PADDING, LARGEST_WHEEL)}
        length={cycle.length}
        flows={cycle.days.map(({ flow }) => flow)}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        valueText={`Day ${selectedDay}, ${date}. ${selected.status}`}
        renderCard={(size) => (
          <CycleCard size={size} day={selectedDay} date={date} status={selected.status} />
        )}
      />
      {/* One height for all three, so nothing below jumps as the days change. */}
      <View className="min-h-14 flex-row flex-wrap items-center justify-center gap-2">
        {!isToday && (
          <Button
            icon="undo"
            variant="secondary"
            size="small"
            label="Today"
            hint="Go back to today"
            onPress={() => setSelectedDay(cycle.today)}
          />
        )}
        <Button
          size={isToday ? 'large' : 'small'}
          label={label}
          onPress={() => router.push({ pathname: '/day', params: { date: selected.date } })}
        />
      </View>
    </View>
  );
}
