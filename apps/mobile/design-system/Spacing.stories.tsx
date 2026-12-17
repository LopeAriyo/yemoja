import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';

import { Group, Row, Specimen } from './Sheet';

const meta = { title: 'Atoms/Tokens/Spacing and shape', parameters: { isWide: true } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const SPACES = [
  { name: '1', className: 'w-1', note: 'A title and its note' },
  { name: '2', className: 'w-2', note: 'A label and its field' },
  { name: '3', className: 'w-3', note: 'Cards in a list' },
  { name: '4', className: 'w-4', note: 'Between questions' },
  { name: '5', className: 'w-5', note: 'Inside a card, and the sides of a screen' },
  { name: '6', className: 'w-6', note: 'The top of a screen' },
  { name: '8', className: 'w-8', note: 'Between sections' },
];

/** Tailwind's scale. Each step is 4 on the web and 3.5 on a phone. */
export const Spaces: Story = {
  render: () => (
    <Group title="Spacing">
      <View className="gap-5">
        {SPACES.map(({ name, className, note }) => (
          <Specimen key={name} name={name} note={note}>
            <View className={`h-6 bg-primary ${className}`} />
          </Specimen>
        ))}
      </View>
    </Group>
  ),
};

/** Flat colour separates things. There are no borders and no shadows. */
export const Shapes: Story = {
  render: () => (
    <>
      <Group title="Corners">
        <Row>
          <Specimen name="rounded-3xl" note="Cards and panels">
            <View className="h-24 w-36 rounded-3xl bg-surface" />
          </Specimen>
          <Specimen name="rounded-2xl" note="Smaller blocks">
            <View className="h-24 w-36 rounded-2xl bg-surface" />
          </Specimen>
          <Specimen name="rounded-full" note="Buttons, chips and fields">
            <View className="h-12 w-36 rounded-full bg-surface" />
          </Specimen>
        </Row>
      </Group>
      <Group title="Layers" note="Page, then surface, then inset. Primary is for what stands out the most.">
        <View className="max-w-[560px] gap-3">
          <View className="rounded-3xl bg-surface p-5">
            <View className="h-12 rounded-2xl bg-inset" />
          </View>
          <View className="h-20 rounded-3xl bg-primary" />
        </View>
      </Group>
      <Group title="Touch" note="Nothing to press is smaller than 44 high on the web, or 38 on a phone.">
        <Row>
          <Specimen name="min-h-11" note="Text buttons and chips">
            <View className="h-11 w-11 rounded-full bg-chip" />
          </Specimen>
          <Specimen name="h-12" note="Buttons, icons and fields">
            <View className="h-12 w-12 rounded-full bg-chip" />
          </Specimen>
        </Row>
      </Group>
    </>
  ),
};
