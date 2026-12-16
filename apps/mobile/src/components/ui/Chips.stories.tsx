import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';

import { Chips } from './Chips';

const OPTIONS = ['Cramps', 'Headache', 'Back pain', 'Sore breasts'].map((label) => ({ id: label, label }));

const meta = {
  title: 'Molecules/Chips',
  component: Chips,
  args: { label: 'Pain', options: OPTIONS, selected: ['Cramps'], pick: 'many', onToggle: () => undefined },
  render: function Stateful(args) {
    const [selected, setSelected] = useState<readonly string[]>(args.selected);
    return (
      <Chips
        {...args}
        selected={selected}
        onToggle={(id) => {
          if (args.pick === 'one') setSelected([id]);
          else
            setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
        }}
      />
    );
  },
} satisfies Meta<typeof Chips>;
export default meta;
type Story = StoryObj<typeof meta>;

export const PickMany: Story = {};
export const PickOne: Story = { args: { pick: 'one' } };
