import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { DayLogCard } from './DayLogCard';
import { Legend } from './Legend';
import { TaskRow } from './TaskRow';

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
export const HealthTask: Story = {
  render: () => (
    <TaskRow
      task={{
        id: '1',
        type: 'cervical_screening',
        title: 'Title of the task',
        dueDate: '2026-12-30',
        notes: '',
        recurrence: 'none',
        status: 'to_do',
        conversationId: null,
      }}
    />
  ),
};
