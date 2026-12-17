import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { JournalTile, TileGrid } from './JournalTile';

const meta = {
  title: 'Molecules/Journal tile',
  component: JournalTile,
  args: {
    id: 'endometriosis',
    name: 'Endometriosis',
    description: 'Pain, bowel, bladder and energy',
    onPress: () => undefined,
  },
} satisfies Meta<typeof JournalTile>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WayIn: Story = {};
export const Choice: Story = {
  render: (args) => (
    <TileGrid>
      {[
        <JournalTile key="endometriosis" {...args} isSelected />,
        <JournalTile key="pmos" {...args} id="pmos" name="PMOS" isSelected={false} />,
      ]}
    </TileGrid>
  ),
};
