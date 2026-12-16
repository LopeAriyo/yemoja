import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';

import { CycleCard } from './CycleCard';
import { CycleWheel } from './CycleWheel';

const meta = {
  title: 'Organisms/Cycle wheel',
  component: CycleWheel,
  args: {
    length: 28,
    selectedDay: 11,
    size: 320,
    valueText: '',
    flows: ['medium', 'heavy', 'medium', 'medium', 'light'],
    onSelectDay: () => undefined,
    renderCard: () => null,
  },
  render: function Stateful(args) {
    const [day, setDay] = useState(args.selectedDay);
    const status = `Period starts in ${args.length + 1 - day} days`;
    return (
      <CycleWheel
        {...args}
        selectedDay={day}
        onSelectDay={setDay}
        valueText={`Day ${day}. ${status}`}
        renderCard={(size) => <CycleCard day={day} date="16 Dec" status={status} size={size} />}
      />
    );
  },
} satisfies Meta<typeof CycleWheel>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Drag the handle, tap the ring, or use the arrow keys. */
export const RegularCycle: Story = {};
export const LongCycle: Story = { args: { length: 43, selectedDay: 38 } };
/** The smallest phone it is drawn for. */
export const Small: Story = { args: { size: 250 } };
