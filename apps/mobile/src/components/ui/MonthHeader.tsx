import { Text, View } from 'react-native';

import { formatMonth, shiftMonth } from '@/lib/format';

import { IconButton } from './IconButton';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

interface MonthHeaderProps {
  month: string;
  onChangeMonth: (month: string) => void;
  /** The months there is anything to show for. Left out, there is no end. */
  first?: string;
  last?: string;
}

/** Sits on top of any month, with the arrows and the days of the week. */
export function MonthHeader({ month, onChangeMonth, first, last }: MonthHeaderProps) {
  return (
    <>
      <View className="flex-row items-center justify-between pb-2">
        <IconButton
          isFilled
          icon="back"
          label="Previous month"
          disabled={first !== undefined && month <= first}
          onPress={() => onChangeMonth(shiftMonth(month, -1))}
        />
        <Text role="heading" aria-level={2} className="type-h3 text-ink" aria-live="polite">
          {formatMonth(month)}
        </Text>
        <IconButton
          isFilled
          icon="arrow"
          label="Next month"
          disabled={last !== undefined && month >= last}
          onPress={() => onChangeMonth(shiftMonth(month, 1))}
        />
      </View>
      <View className="flex-row" aria-hidden>
        {WEEKDAYS.map((day, index) => (
          <Text key={index} className="type-caption-strong flex-1 text-center text-muted">
            {day}
          </Text>
        ))}
      </View>
    </>
  );
}
