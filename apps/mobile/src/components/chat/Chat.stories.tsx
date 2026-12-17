import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { ChatInput } from './ChatInput';
import { Prompts } from './Prompts';

const meta = { title: 'Molecules/Chat input' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const stay = () => undefined;

export const Input: Story = { render: () => <ChatInput isSending={false} onSend={stay} /> };
export const SuggestedReplies: Story = {
  render: () => (
    <Prompts
      prompts={[
        { id: 'plan', label: 'Help me plan' },
        { id: 'food', label: 'What should I eat?' },
      ]}
      onPick={stay}
    />
  ),
};
