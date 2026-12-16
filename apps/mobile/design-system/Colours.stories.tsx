import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text, View } from 'react-native';

import { themes } from '@/theme/palette';

import { getContrast } from './contrast';
import { Group, Row } from './Sheet';

type Colour = keyof typeof themes.light;

const meta = { title: 'Atoms/Tokens/Colours', parameters: { isWide: true } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const GROUPS: { title: string; note: string; names: Colour[] }[] = [
  {
    title: 'Blues',
    note: 'The dark blue and the light blue from the 2020 app. Dark mode swaps the two.',
    names: ['page', 'surface', 'inset', 'primary', 'on-primary', 'chip', 'accent'],
  },
  {
    title: 'Text',
    note: 'Ink for anything to read, and muted for what backs it up.',
    names: ['ink', 'muted', 'error'],
  },
  { title: 'Fields', note: 'White in both modes.', names: ['field', 'on-field', 'placeholder'] },
  {
    title: 'Flow',
    note: 'Light to super, then the days that are predicted.',
    names: ['flow-light', 'flow-medium', 'flow-heavy', 'flow-super', 'predicted'],
  },
  {
    title: 'Calendar marks',
    note: 'Each one also has a name in the key and for screen readers.',
    names: ['period', 'symptom', 'task', 'change'],
  },
  { title: 'Charts', note: 'For lines, bars and bands.', names: ['chart-low', 'chart-high', 'chart-third'] },
  {
    title: 'Moods',
    note: 'The same in both modes, because each colour is how a mood is recognised.',
    names: [
      'mood-great',
      'mood-good',
      'mood-okay',
      'mood-irritable',
      'mood-anxious',
      'mood-sad',
      'mood-angry',
      'mood-sensitive',
      'mood-excited',
      'mood-confident',
      'mood-insecure',
      'mood-grateful',
      'mood-indifferent',
      'features',
    ],
  },
];

function Swatch({ name }: { name: Colour }) {
  return (
    <View className="w-36 gap-1.5">
      {/* The frame keeps a colour in sight when it matches the page. */}
      <View className="rounded-2xl bg-chip p-1">
        <View className="h-20 flex-row overflow-hidden rounded-xl">
          <View className="flex-1" style={{ backgroundColor: themes.light[name] }} />
          <View className="flex-1" style={{ backgroundColor: themes.dark[name] }} />
        </View>
      </View>
      <Text className="type-caption-strong text-ink">{name}</Text>
      <Text className="type-caption text-ink">
        {themes.light[name] === themes.dark[name]
          ? themes.light[name]
          : `${themes.light[name]}  ${themes.dark[name]}`}
      </Text>
    </View>
  );
}

/** Light mode is on the left of each block and dark mode on the right. */
export const AllColours: Story = {
  render: () => (
    <>
      {GROUPS.map(({ title, note, names }) => (
        <Group key={title} title={title} note={note}>
          <Row>
            {names.map((name) => (
              <Swatch key={name} name={name} />
            ))}
          </Row>
        </Group>
      ))}
    </>
  ),
};

const PAIRS: [text: Colour, background: Colour][] = [
  ['ink', 'page'],
  ['ink', 'surface'],
  ['ink', 'chip'],
  ['muted', 'page'],
  ['muted', 'surface'],
  ['on-primary', 'primary'],
  ['error', 'page'],
  ['error', 'surface'],
  ['on-field', 'field'],
  ['placeholder', 'field'],
];

/** Every pair used for text, with its contrast. Text needs 4.5 or more. */
export const TextPairs: Story = {
  render: () => (
    <>
      {(['light', 'dark'] as const).map((mode) => (
        <Group key={mode} title={mode === 'light' ? 'Light mode' : 'Dark mode'}>
          <Row>
            {PAIRS.map(([text, background]) => {
              const theme = themes[mode];
              return (
                <View key={`${text} ${background}`} className="rounded-2xl bg-chip p-1">
                  <View className="w-44 gap-1 rounded-xl p-4" style={{ backgroundColor: theme[background] }}>
                    <Text className="type-h1" style={{ color: theme[text] }}>
                      {getContrast(theme[text], theme[background]).toFixed(1)}
                    </Text>
                    <Text className="type-small-strong" style={{ color: theme[text] }}>
                      {text} on {background}
                    </Text>
                  </View>
                </View>
              );
            })}
          </Row>
        </Group>
      ))}
    </>
  ),
};
