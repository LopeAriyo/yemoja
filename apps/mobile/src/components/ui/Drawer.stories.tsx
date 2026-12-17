import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text, View } from 'react-native';

import { Drawer } from './Drawer';

const meta = { title: 'Organisms/Drawer' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Slides up over a screen. Swipe down, press close or press above it to leave. */
export const OverAScreen: Story = {
  render: () => (
    <View className="h-[480px] overflow-hidden">
      <Drawer title="Wednesday 16 December" subtitle="Day 24 of your cycle" onClose={() => undefined}>
        <Text className="type-body text-ink">What is tracked for the day goes here.</Text>
      </Drawer>
    </View>
  ),
};
