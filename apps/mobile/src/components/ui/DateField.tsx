import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { formatWeekday } from '@/lib/format';
import { useColours } from '@/theme/ThemeProvider';

import { Icon } from './Icon';
import { MonthGrid } from './MonthGrid';

interface DateFieldProps {
  label: string;
  value: string;
  onChange: (date: string) => void;
}

export function DateField({ label, value, onChange }: DateFieldProps) {
  const colours = useColours();
  const [isOpen, setIsOpen] = useState(false);
  const [month, setMonth] = useState(value.slice(0, 7));

  return (
    <View className="gap-2">
      <Text className="type-small-strong text-ink">{label}</Text>
      <Pressable
        role="button"
        aria-label={`${label}, ${formatWeekday(value)}`}
        aria-expanded={isOpen}
        onPress={() => {
          setMonth(value.slice(0, 7));
          setIsOpen(!isOpen);
        }}
        className="h-14 flex-row items-center justify-between rounded-full bg-field px-5 active:opacity-80">
        <Text className="type-body text-on-field">{formatWeekday(value)}</Text>
        <Icon name="calendar" size={18} color={colours['on-field']} />
      </Pressable>
      {isOpen && (
        <View className="rounded-3xl bg-surface p-3">
          <MonthGrid
            month={month}
            onChangeMonth={setMonth}
            selected={value}
            onSelect={(date) => {
              onChange(date);
              setIsOpen(false);
            }}
          />
        </View>
      )}
    </View>
  );
}
