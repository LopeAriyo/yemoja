import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { View } from 'react-native';

import { Button } from './Button';
import { IconButton } from './IconButton';
import { TextButton } from './TextButton';

const meta = {
  title: 'Atoms/Buttons',
  component: Button,
  args: { label: 'Start a chat', onPress: () => undefined },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

const stay = () => undefined;

/** Every shape and size together. They all start from the same three components. */
export const AllButtons: Story = {
  render: () => (
    <View className="items-start gap-8">
      {(['large', 'small'] as const).map((size) => (
        <View key={size} className="items-start gap-3">
          <Button size={size} label={`Primary, ${size}`} onPress={stay} />
          <Button size={size} label={`Secondary, ${size}`} variant="secondary" onPress={stay} />
          <Button size={size} label="With an arrow" hasArrow onPress={stay} />
          <Button size={size} label="Disabled" disabled onPress={stay} />
        </View>
      ))}
      <View className="flex-row gap-3">
        <IconButton icon="settings" label="Settings" onPress={stay} />
        <IconButton isFilled icon="left" label="Earlier" onPress={stay} />
        <IconButton isFilled disabled icon="right" label="Later" onPress={stay} />
      </View>
      <View className="flex-row gap-6">
        <TextButton label="Text button" onPress={stay} />
        <TextButton isDanger label="Delete" onPress={stay} />
      </View>
    </View>
  ),
};
export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Small: Story = { args: { size: 'small' } };
export const WithArrow: Story = { args: { label: 'See your cycle', hasArrow: true } };
export const Disabled: Story = { args: { disabled: true } };
/** Text wraps and the button grows, so larger text is never cut off. */
export const LongLabel: Story = {
  args: { label: 'Add these three things to my calendar for next week and remind me' },
};
