import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { EntryCard } from './EntryCard';

const meta = { title: 'Molecules/Journal entry' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Typed: Story = {
  render: () => (
    <EntryCard
      entry={{
        id: '1',
        date: '2026-12-10',
        journalId: 'general',
        journalName: 'General',
        selections: [{ option: 'mood_anxious', details: {} }],
        measures: {},
        moment: null,
        note: 'What someone wrote goes here, up to three lines of it.',
        voice: null,
        helpful: null,
        cycleDay: 18,
        tags: ['Anxious'],
        mood: 'Anxious',
      }}
    />
  ),
};
