import { getDay, parseISO } from 'date-fns';
import { Pressable, Text, View } from 'react-native';

import { formatWeekday } from '@/lib/format';

import { MonthHeader } from './MonthHeader';

interface MonthGridProps {
  month: string;
  onChangeMonth: (month: string) => void;
  selected: string;
  onSelect: (date: string) => void;
}

export function MonthGrid({ month, onChangeMonth, selected, onSelect }: MonthGridProps) {
  const first = `${month}-01`;
  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate();
  const blanks = (getDay(parseISO(first)) + 6) % 7;
  const cells = [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`),
  ];
  while (cells.length % 7) cells.push(null);

  return (
    <View>
      <MonthHeader month={month} onChangeMonth={onChangeMonth} />
      {Array.from({ length: cells.length / 7 }, (_, week) => (
        <View key={week} className="flex-row">
          {cells.slice(week * 7, week * 7 + 7).map((date, index) => {
            if (!date) return <View key={index} className="flex-1" />;
            const isSelected = date === selected;
            return (
              <Pressable
                key={date}
                role="button"
                aria-label={isSelected ? `${formatWeekday(date)}. Selected` : formatWeekday(date)}
                onPress={() => onSelect(date)}
                className="h-12 flex-1 items-center justify-center active:opacity-60">
                <View
                  className={`h-10 w-10 items-center justify-center rounded-full ${isSelected ? 'bg-primary' : ''}`}>
                  <Text
                    className={`type-small-strong ${isSelected ? 'text-on-primary' : 'text-ink'}`}
                    maxFontSizeMultiplier={1.3}>
                    {Number(date.slice(8))}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
