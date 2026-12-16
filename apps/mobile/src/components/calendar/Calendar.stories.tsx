import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { DayLogCard } from './DayLogCard';
import { Legend } from './Legend';

const meta = { title: 'Molecules/Calendar' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Key: Story = { render: () => <Legend /> };
export const DayInTheList: Story = {
  render: () => (
    <DayLogCard
      log={{
        date: '2026-12-10',
        flow: 'heavy',
        mood: 'mood_sad',
        title: 'Title',
        details: ['First detail', 'Second detail'],
        hasTyped: true,
        hasVoice: true,
      }}
    />
  ),
};
