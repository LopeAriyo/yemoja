import type { Flow } from '@yemoja/contract';
import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { Droplet } from '@/components/ui/Droplet';
import { Face, isMood } from '@/components/ui/Face';
import { themes } from '@/theme/palette';

import { Group, Row, Specimen } from './Sheet';

const meta = { title: 'Atoms/Illustrations', parameters: { isWide: true } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const MOODS = Object.keys(themes.light)
  .filter((name) => name.startsWith('mood-'))
  .map((name) => name.replace('-', '_'))
  .filter(isMood);
const FLOWS: (Flow | 'predicted')[] = ['light', 'medium', 'heavy', 'super_heavy', 'predicted'];

/** Drawn for Yemoja. The shape says as much as the colour does. */
export const Marks: Story = {
  render: () => (
    <>
      <Group title="Mood faces" note="Each has its own face, so it does not rest on colour alone.">
        <Row>
          {MOODS.map((mood) => (
            <Specimen key={mood} name={mood}>
              <Face mood={mood} size={64} />
            </Specimen>
          ))}
        </Row>
      </Group>
      <Group title="Flow droplets" note="They grow and darken as the flow gets heavier.">
        <Row>
          {FLOWS.map((flow) => (
            <Specimen key={flow} name={flow}>
              <Droplet flow={flow} size={56} />
            </Specimen>
          ))}
        </Row>
      </Group>
    </>
  ),
};
