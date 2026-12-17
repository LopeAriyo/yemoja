import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';

import { MessageBubble, Thinking } from './MessageBubble';

const meta = {
  title: 'Molecules/Message bubble',
  component: MessageBubble,
} satisfies Meta<typeof MessageBubble>;
export default meta;
type Story = StoryObj<typeof meta>;

export const FromYemoja: Story = {
  args: { message: { from: 'yemoja', text: 'What would help?', card: null } },
};
export const FromYou: Story = { args: { message: { from: 'user', text: 'A recipe idea', card: null } } };
export const WithASummary: Story = {
  args: {
    message: {
      from: 'yemoja',
      text: 'A person can help more than I can.',
      card: {
        kind: 'summary',
        title: 'People you can talk to',
        lines: ['Call Samaritans free on 116 123, at any time'],
      },
    },
  },
};
export const Answering: Story = {
  args: { message: { from: 'yemoja', text: '', card: null } },
  render: () => (
    <View>
      <Thinking />
    </View>
  ),
};
