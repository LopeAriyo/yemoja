import type { CycleBar, CycleView } from '@yemoja/contract';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';

import { Face, isMood } from '@/components/ui/Face';
import { Panel } from '@/components/ui/Panel';
import { Segments } from '@/components/ui/Segments';
import { Loaded } from '@/components/ui/Status';
import { TextButton } from '@/components/ui/TextButton';
import { formatShort, formatWeekday } from '@/lib/format';
import { FLOW_COLOURS } from '@/lib/labels';
import { useCycleView } from '@/lib/queries';
import { getCycleTitle } from '@/lib/stretch';
import { useColours } from '@/theme/ThemeProvider';

import { Key } from './Key';
import { Stepper } from './Stepper';

type HistoryView = 'cycle' | 'mood';
const VIEWS: { id: HistoryView; label: string }[] = [
  { id: 'cycle', label: 'Cycle history' },
  { id: 'mood', label: 'Mood history' },
];
const CYCLES_SHOWN = 4;
const DAYS_PER_ROW = 7;

const getTitle = ({ endDate, length }: CycleBar) => (endDate ? `${length} days` : 'This cycle');
const getDates = ({ startDate, endDate }: CycleBar) =>
  endDate ? `${formatShort(startDate)} to ${formatShort(endDate)}` : `Started ${formatShort(startDate)}`;

/** The whole cycle in one bar, with the flow of each period day at the start. */
function CycleRow({ cycle, longest }: { cycle: CycleBar; longest: number }) {
  const colours = useColours();
  const { length, periodLength, ovulationDay, flows, today } = cycle;
  const at = (days: number) => `${(days / length) * 100}%` as const;
  return (
    <View
      accessible
      role="img"
      aria-label={[
        getTitle(cycle),
        getDates(cycle),
        today && `Today is day ${today}`,
        `${periodLength} day period`,
        `Ovulation around day ${ovulationDay}, an estimate`,
      ]
        .filter(Boolean)
        .join('. ')}>
      <View className="mb-1.5 flex-row flex-wrap items-baseline justify-between gap-x-3">
        <Text className="type-small-strong text-ink">{getTitle(cycle)}</Text>
        <Text className="type-caption text-ink">{getDates(cycle)}</Text>
      </View>
      <View
        className="h-4 overflow-hidden rounded-full bg-inset"
        style={{ width: `${(length / longest) * 100}%` }}>
        <View className="absolute h-4 flex-row" style={{ width: at(periodLength) }}>
          {flows.map((flow, index) => (
            <View
              key={index}
              className="h-4 flex-1"
              // Overlaps a little, or the page shows through between two days.
              style={{ marginRight: -1, backgroundColor: flow ? colours[FLOW_COLOURS[flow]] : colours.chip }}
            />
          ))}
        </View>
        <View
          className="absolute h-4 rounded-full bg-chart-low"
          style={{ left: at(ovulationDay - 2), width: at(3) }}
        />
        {today !== null && (
          <View
            className="absolute h-4 w-4 items-center justify-center rounded-full bg-ink"
            style={{ left: at(today - 0.5), marginLeft: -8 }}>
            <View className="h-1.5 w-1.5 rounded-full bg-surface" />
          </View>
        )}
      </View>
    </View>
  );
}

function CycleAxis({ longest }: { longest: number }) {
  const days = Array.from(
    { length: Math.floor(longest / DAYS_PER_ROW) },
    (_, index) => (index + 1) * DAYS_PER_ROW,
  );
  return (
    <View className="h-4" aria-hidden>
      {[1, ...days].map((day) => (
        <Text
          key={day}
          className="type-caption absolute w-8 text-center text-muted"
          style={{ left: `${((day - 0.5) / longest) * 100}%`, marginLeft: -16 }}
          maxFontSizeMultiplier={1.2}>
          {day}
        </Text>
      ))}
    </View>
  );
}

const NoCycles = () => (
  <Text className="type-body text-ink">Your cycles show up here once you log a period.</Text>
);

function CycleHistory({ cycles }: { cycles: CycleBar[] }) {
  const colours = useColours();
  const [isAll, setIsAll] = useState(false);
  const longest = Math.max(...cycles.map(({ length }) => length));
  const dot = (colour: string) => (
    <View className="h-3 w-3 rounded-full" style={{ backgroundColor: colour }} />
  );
  if (cycles.length === 0) {
    return <NoCycles />;
  }
  return (
    <>
      <View className="gap-4">
        {(isAll ? cycles : cycles.slice(0, CYCLES_SHOWN)).map((cycle) => (
          <CycleRow key={cycle.startDate} cycle={cycle} longest={longest} />
        ))}
        <CycleAxis longest={longest} />
      </View>
      <View className="flex-row flex-wrap gap-x-4 gap-y-2">
        <Key label="Period">{dot(colours['flow-medium'])}</Key>
        <Key label="Around ovulation, an estimate">{dot(colours['chart-low'])}</Key>
        <Key label="Today">{dot(colours.ink)}</Key>
      </View>
      {cycles.length > CYCLES_SHOWN && (
        <View className="-my-3">
          <TextButton
            label={isAll ? 'Show fewer' : `Show all ${cycles.length} cycles`}
            onPress={() => setIsAll(!isAll)}
          />
        </View>
      )}
    </>
  );
}

/** Every day as a face, or an empty circle. */
function MoodDays({ days }: Pick<CycleView, 'days'>) {
  const router = useRouter();
  const size = useWindowDimensions().width < 370 ? 28 : 34;
  const rows = Math.ceil(days.length / DAYS_PER_ROW);
  return (
    <View className="gap-2">
      {Array.from({ length: rows }, (_, row) => (
        <View key={row} className="flex-row">
          {Array.from({ length: DAYS_PER_ROW }, (_, column) => {
            const index = row * DAYS_PER_ROW + column;
            const day = days[index];
            if (!day) return <View key={column} className="flex-1" />;
            const { date, mood, isFuture } = day;
            return (
              <Pressable
                key={date}
                role="button"
                aria-label={`${formatWeekday(date)}. ${isMood(mood) ? `Mood ${mood.slice('mood_'.length)}` : 'No mood'}`}
                onPress={() => router.push({ pathname: '/day', params: { date } })}
                className="min-h-12 flex-1 items-center gap-1 active:opacity-60">
                {isMood(mood) ? (
                  <Face mood={mood} size={size} />
                ) : (
                  <View
                    className={`rounded-full bg-inset ${isFuture ? 'opacity-50' : ''}`}
                    style={{ width: size, height: size }}
                  />
                )}
                <Text className="type-caption-strong text-ink" maxFontSizeMultiplier={1.2}>
                  {index + 1}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function MoodHistory() {
  const router = useRouter();
  const [back, setBack] = useState(0);
  const moods = useCycleView(back);
  return (
    <Loaded query={moods}>
      {(view) =>
        view ? (
          <>
            <Stepper
              title={getCycleTitle(back)}
              dates={`${formatShort(view.from)} to ${formatShort(view.to)}`}
              back={back}
              hasEarlier={view.hasEarlier}
              onStep={setBack}
            />
            <MoodDays days={view.days} />
            <View className="-my-3">
              <TextButton
                label="See your mood calendar"
                onPress={() => router.navigate({ pathname: '/calendar', params: { show: 'mood' } })}
              />
            </View>
          </>
        ) : (
          <NoCycles />
        )
      }
    </Loaded>
  );
}

export function History({ cycles }: { cycles: CycleBar[] }) {
  const [view, setView] = useState<HistoryView>('cycle');
  return (
    <Panel>
      <Segments isInset label="Show your history of" options={VIEWS} selected={view} onSelect={setView} />
      {view === 'cycle' ? <CycleHistory cycles={cycles} /> : <MoodHistory />}
    </Panel>
  );
}
