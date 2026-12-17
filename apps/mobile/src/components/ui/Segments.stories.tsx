import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';

import { Panel } from './Panel';
import { Segments } from './Segments';

const meta = {
  title: 'Molecules/Segments',
  component: Segments,
  args: {
    label: 'Show on the calendar',
    options: [
      { id: 'period', label: 'Period' },
      { id: 'mood', label: 'Mood' },
    ],
    selected: 'period',
    onSelect: () => undefined,
  },
  render: function Stateful(args) {
    const [selected, setSelected] = useState(args.selected);
    const segments = <Segments {...args} selected={selected} onSelect={setSelected} />;
    return args.isInset ? <Panel>{segments}</Panel> : segments;
  },
} satisfies Meta<typeof Segments>;
export default meta;
type Story = StoryObj<typeof meta>;

export const OnThePage: Story = {};
export const OnAPanel: Story = { args: { isInset: true } };
