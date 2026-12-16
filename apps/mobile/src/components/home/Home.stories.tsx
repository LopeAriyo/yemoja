import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { CheckInCard } from './CheckInCard';
import { SuggestionCard } from './SuggestionCard';

const meta = { title: 'Organisms/Home cards' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const MOODS = ['great', 'good', 'okay', 'irritable', 'anxious', 'sad'].map((mood) => ({
  id: `mood_${mood}`,
  label: mood[0]!.toUpperCase() + mood.slice(1),
  details: [],
  isExclusive: false,
}));
const GROUPS = [{ id: 'mood', label: 'Mood', pick: 'one' as const, options: MOODS, measure: null }];

export const CheckIn: Story = { render: () => <CheckInCard isDone={false} groups={GROUPS} /> };
export const CheckInDone: Story = { render: () => <CheckInCard isDone groups={GROUPS} /> };
export const Suggestion: Story = {
  render: () => (
    <SuggestionCard
      suggestion={{
        key: 'plan',
        title: 'Plan for your next period',
        body: 'It could start between 22 and 26 December. Let’s get a few things ready.',
        action: 'Start a chat',
      }}
    />
  ),
};
