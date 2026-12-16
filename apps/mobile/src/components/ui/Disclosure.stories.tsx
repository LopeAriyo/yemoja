import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { Text } from 'react-native';

import { Disclosure } from './Disclosure';

const meta = {
  title: 'Molecules/Disclosure',
  component: Disclosure,
  args: {
    id: 'sleep',
    label: 'Sleep',
    summary: 'Slept 7 hours',
    isOpen: false,
    onToggle: () => undefined,
    children: <Text className="type-body text-ink">Whatever belongs inside.</Text>,
  },
  render: function Stateful(args) {
    const [isOpen, setIsOpen] = useState(args.isOpen);
    return <Disclosure {...args} isOpen={isOpen} onToggle={() => setIsOpen(!isOpen)} />;
  },
} satisfies Meta<typeof Disclosure>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { isOpen: true } };
