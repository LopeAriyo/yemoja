import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { MomentCards } from './MomentCards';

const meta = { title: 'Organisms/Morning and night' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Always in the opposite blue to the screen, in both modes. */
export const BeforeAndAfterLogging: Story = {
  render: () => (
    <MomentCards
      cards={[
        { id: 'morning', question: 'How did you sleep?', journalId: 'general', groupIds: [], entryId: null },
        { id: 'evening', question: 'How was your day?', journalId: 'general', groupIds: [], entryId: '1' },
      ]}
    />
  ),
};
