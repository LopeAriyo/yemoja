import type { MonthDay } from '@yemoja/contract';
import { getDay, parseISO } from 'date-fns';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Droplet } from '@/components/ui/Droplet';
import { Face, isMood } from '@/components/ui/Face';
import { MonthHeader } from '@/components/ui/MonthHeader';
import { formatWeekday } from '@/lib/format';
import { FLOW_LABELS } from '@/lib/labels';

export type CalendarMode = 'period' | 'mood';

const MARK = 38;

const describe = (day: MonthDay, isToday: boolean) =>
  [
    formatWeekday(day.date),
    isToday && 'Today',
    day.flow && `Period, ${FLOW_LABELS[day.flow].toLowerCase()}`,
    day.isPredicted && 'Period predicted',
    isMood(day.mood) && `Mood ${day.mood.slice('mood_'.length)}`,
    ...day.symptoms,
    day.taskCount > 0 && 'Health task',
    day.markerCount > 0 && 'Medication change',
  ]
    .filter(Boolean)
    .join('. ');

/** A droplet or a face, whichever the calendar is showing, or an empty circle. */
function Mark({ day, mode, isFuture }: { day: MonthDay; mode: CalendarMode; isFuture: boolean }) {
  if (mode === 'mood' && isMood(day.mood)) return <Face mood={day.mood} size={MARK} />;
  if (mode === 'period' && (day.flow || day.isPredicted))
    return <Droplet flow={day.flow ?? 'predicted'} size={MARK} />;
  return (
    <View
      className={`rounded-full bg-surface ${isFuture ? 'opacity-50' : ''}`}
      style={{ width: MARK, height: MARK }}
    />
  );
}

interface DayCellProps {
  day: MonthDay;
  mode: CalendarMode;
  today: string;
  onSelect: (date: string) => void;
}

function DayCell({ day, mode, today, onSelect }: DayCellProps) {
  const isToday = day.date === today;
  return (
    <Pressable
      role="button"
      aria-label={describe(day, isToday)}
      onPress={() => onSelect(day.date)}
      className="flex-1 items-center gap-0.5 py-1 active:opacity-60">
      <Mark day={day} mode={mode} isFuture={day.date > today} />
      <View className={`min-w-7 items-center rounded-full px-1.5 py-0.5 ${isToday ? 'bg-primary' : ''}`}>
        <Text
          className={`type-caption-strong ${isToday ? 'text-on-primary' : 'text-ink'}`}
          maxFontSizeMultiplier={1.2}>
          {Number(day.date.slice(8))}
        </Text>
      </View>
      <View className="h-2 flex-row gap-0.5">
        {mode === 'period' && day.symptoms.length > 0 && <View className="h-2 w-2 rounded-full bg-symptom" />}
        {mode === 'period' && day.taskCount > 0 && <View className="h-2 w-2 rounded-full bg-task" />}
        {mode === 'period' && day.markerCount > 0 && <View className="h-2 w-2 rounded-full bg-change" />}
      </View>
    </Pressable>
  );
}

interface MonthCalendarProps {
  /** Every day there is, from the first one logged. */
  days: MonthDay[];
  mode: CalendarMode;
  today: string;
  onSelect: (date: string) => void;
}

export function MonthCalendar({ days, mode, today, onSelect }: MonthCalendarProps) {
  const [month, setMonth] = useState(today.slice(0, 7));
  const inMonth = days.filter(({ date }) => date.startsWith(month));
  const blanks = (getDay(parseISO(`${month}-01`)) + 6) % 7;
  const cells = [...Array.from({ length: blanks }, () => null), ...inMonth];
  while (cells.length % 7) cells.push(null);

  return (
    <View>
      <MonthHeader
        month={month}
        onChangeMonth={setMonth}
        first={days[0]?.date.slice(0, 7)}
        last={days.at(-1)?.date.slice(0, 7)}
      />
      {Array.from({ length: cells.length / 7 }, (_, week) => (
        <View key={week} className="flex-row">
          {cells
            .slice(week * 7, week * 7 + 7)
            .map((day, index) =>
              day ? (
                <DayCell key={day.date} day={day} mode={mode} today={today} onSelect={onSelect} />
              ) : (
                <View key={index} className="flex-1" />
              ),
            )}
        </View>
      ))}
    </View>
  );
}
