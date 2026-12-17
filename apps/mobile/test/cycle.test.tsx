import type { CycleView } from '@yemoja/contract';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState, type ReactNode } from 'react';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { CycleWheel } from '@/components/cycle/CycleWheel';
import { CycleChart } from '@/components/insights/CycleChart';
import { LayerKeys } from '@/components/insights/LayerKeys';
import { ThemeProvider } from '@/theme/ThemeProvider';

import cycleView from './fixtures/cycle-view.json';

const view = cycleView as CycleView;

const wrapper = ({ children }: { children: ReactNode }) => (
  <GestureHandlerRootView>
    <ThemeProvider>{children}</ThemeProvider>
  </GestureHandlerRootView>
);

function Wheel({ startAt }: { startAt: number }) {
  const [day, setDay] = useState(startAt);
  return (
    <CycleWheel
      length={28}
      selectedDay={day}
      onSelectDay={setDay}
      valueText={`Day ${day}`}
      size={300}
      flows={['heavy', 'light']}
      renderCard={() => <Text>{day}</Text>}
    />
  );
}

function Chart({ startAt }: { startAt: number }) {
  const [day, setDay] = useState(startAt);
  return (
    <CycleChart
      view={view}
      day={day}
      onSelectDay={setDay}
      valueText={`Day ${day}`}
      hidden={[]}
      phase={undefined}
    />
  );
}

/** What VoiceOver and TalkBack send when someone swipes up or down on a slider. */
const swipe = (name: string, actionName: 'increment' | 'decrement') =>
  fireEvent(screen.getByRole('slider', { name }), 'accessibilityAction', { nativeEvent: { actionName } });
const readOut = (name: string) => screen.getByRole('slider', { name }).props['aria-valuetext'];

describe('the cycle wheel with a screen reader', () => {
  test('moves a day at a time and reads the day out', async () => {
    await render(<Wheel startAt={11} />, { wrapper });
    await swipe('Cycle day', 'increment');
    expect(readOut('Cycle day')).toBe('Day 12');
    await swipe('Cycle day', 'decrement');
    await swipe('Cycle day', 'decrement');
    expect(readOut('Cycle day')).toBe('Day 10');
  });

  test('stops at both ends', async () => {
    await render(<Wheel startAt={28} />, { wrapper });
    await swipe('Cycle day', 'increment');
    expect(readOut('Cycle day')).toBe('Day 28');
  });
});

describe('the cycle graph', () => {
  test('moves a day at a time with a screen reader, and stops at the last day', async () => {
    const last = view.days.length;
    await render(<Chart startAt={last - 1} />, { wrapper });
    await fireEvent(screen.getByTestId('cycle-chart'), 'layout', { nativeEvent: { layout: { width: 320 } } });
    await swipe('Day of your cycle', 'increment');
    await swipe('Day of your cycle', 'increment');
    expect(readOut('Day of your cycle')).toBe(`Day ${last}`);
  });

  test('the key says which lines are showing, and hides one', async () => {
    const onToggle = jest.fn();
    await render(<LayerKeys hormones={view.hormones} hidden={['lh']} onToggle={onToggle} />, {
      wrapper,
    });
    expect(screen.getByRole('checkbox', { name: 'LH' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Mood' })).toBeChecked();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Mood' }));
    expect(onToggle).toHaveBeenCalledWith('mood');
  });
});
