import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text } from 'react-native';

import { Card } from './Card';

const meta = { title: 'Atoms/Card' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** For one thing. The whole card can be pressed when it opens something. */
export const PlainCard: Story = {
  render: () => (
    <Card label="Title, 30 December" onPress={() => undefined}>
      <Text className="type-body-strong text-ink">Title</Text>
      <Text className="type-small mt-1 text-ink">30 Dec</Text>
    </Card>
  ),
};
/** The strongest thing on a screen, so there is only ever one. */
export const SolidCard: Story = {
  render: () => (
    <Card tone="solid">
      <Text className="type-h2 text-center text-on-primary">How are you feeling today?</Text>
    </Card>
  ),
};
