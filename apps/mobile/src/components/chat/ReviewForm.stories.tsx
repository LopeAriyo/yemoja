import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { ReviewForm } from './ReviewForm';

const meta = { title: 'Organisms/Review form' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Nothing from a chat is saved until it has been checked here. */
export const ReviewBeforeSaving: Story = {
  render: () => (
    <ReviewForm
      isSaving={false}
      onConfirm={() => undefined}
      items={[
        {
          id: '1',
          type: 'gp_visit',
          title: 'GP appointment',
          dueDate: '2026-12-22',
          notes: '',
          status: 'to_do',
          isIncluded: true,
        },
      ]}
    />
  ),
};
