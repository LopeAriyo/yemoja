import type { EnergyLevel, Flow } from '@yemoja/contract';
import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import Svg from 'react-native-svg';

import { Battery } from '@/components/insights/Battery';
import { MomentCover } from '@/components/journal/MomentCards';
import { JournalTile } from '@/components/journal/JournalTile';
import { Droplet } from '@/components/ui/Droplet';
import { Face, isMood } from '@/components/ui/Face';
import { themes } from '@/theme/palette';

import { Group, Row, Specimen } from './Sheet';

const meta = { title: 'Atoms/Illustrations', parameters: { isWide: true } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const JOURNALS = [
  { id: 'general', name: 'General' },
  { id: 'pmos', name: 'PMOS' },
  { id: 'endometriosis', name: 'Endometriosis' },
  { id: 'heavy_periods', name: 'Heavy periods' },
  { id: 'trying_to_conceive', name: 'Trying to conceive' },
  { id: 'pmdd', name: 'PMDD' },
  { id: 'perimenopause', name: 'Perimenopause' },
  { id: 'contraception_change', name: 'Contraception change' },
];
const MOODS = Object.keys(themes.light)
  .filter((name) => name.startsWith('mood-'))
  .map((name) => name.replace('-', '_'))
  .filter(isMood);
const FLOWS: (Flow | 'predicted')[] = ['light', 'medium', 'heavy', 'super_heavy', 'predicted'];
const LEVELS: EnergyLevel[] = ['energy_low', 'energy_steady', 'energy_high'];

/** Always one flat blue, the opposite of the mode it is in. Never yellow and never white. */
export const Covers: Story = {
  render: () => (
    <>
      <Group title="Journal covers" note="One large icon that runs off the bottom right corner.">
        <Row>
          {JOURNALS.map((journal) => (
            <View key={journal.id} className="w-44">
              <JournalTile {...journal} onPress={() => undefined} />
            </View>
          ))}
        </Row>
      </Group>
      <Group title="Morning and night" note="These sit top left, to leave room for the question below.">
        <Row>
          {(['morning', 'evening'] as const).map((id) => (
            <Specimen key={id} name={id}>
              <View className="h-28 w-44 overflow-hidden rounded-3xl bg-primary">
                <MomentCover id={id} />
              </View>
            </Specimen>
          ))}
        </Row>
      </Group>
    </>
  ),
};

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
      <Group title="Energy">
        <Row>
          {LEVELS.map((level) => (
            <Specimen key={level} name={level}>
              <Svg width={33} height={60} viewBox="-5.5 0 11 20" aria-hidden>
                <Battery level={level} width={11} />
              </Svg>
            </Specimen>
          ))}
        </Row>
      </Group>
    </>
  ),
};
