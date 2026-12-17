import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text, View } from 'react-native';

import type { type } from '@/theme/type';

import { Group } from './Sheet';

type StyleName = keyof typeof type;

const meta = { title: 'Atoms/Tokens/Typography', parameters: { isWide: true } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

interface TypeStyle {
  name: StyleName;
  /** Written out in full, because Tailwind only keeps the classes it can read. */
  className: string;
  spec: string;
  use: string;
}

const GROUPS: { title: string; note: string; styles: TypeStyle[] }[] = [
  {
    title: 'Headings',
    note: 'Montserrat ExtraBold. The number is how big it looks. How deep it sits in the page is set with aria-level.',
    styles: [
      { name: 'display', className: 'type-display', spec: '36 on 44', use: 'The greeting on Home' },
      { name: 'h1', className: 'type-h1', spec: '24 on 32', use: 'The question on a screen' },
      { name: 'h2', className: 'type-h2', spec: '20 on 28', use: 'Cards and drawers' },
      { name: 'h3', className: 'type-h3', spec: '18 on 28', use: 'Sections' },
      { name: 'h4', className: 'type-h4', spec: '16 on 24', use: 'Titles inside a card' },
    ],
  },
  {
    title: 'Text',
    note: 'Montserrat Regular, and SemiBold for the strong ones.',
    styles: [
      { name: 'button', className: 'type-button', spec: '18 on 28', use: 'Large buttons' },
      { name: 'body', className: 'type-body', spec: '16 on 24', use: 'Most reading' },
      {
        name: 'body-strong',
        className: 'type-body-strong',
        spec: '16 on 24',
        use: 'Names and small buttons',
      },
      { name: 'small', className: 'type-small', spec: '14 on 20', use: 'Details below a title' },
      { name: 'small-strong', className: 'type-small-strong', spec: '14 on 20', use: 'Labels and links' },
      { name: 'caption', className: 'type-caption', spec: '12 on 16', use: 'Keys and chart labels' },
      { name: 'caption-strong', className: 'type-caption-strong', spec: '12 on 16', use: 'The demo note' },
    ],
  },
];

/**
 * Use a style as one class, such as `type-h2`. They are set in
 * `src/theme/type.js`. Sizes here are for the web. On a phone everything is an eighth smaller.
 */
export const AllStyles: Story = {
  render: () => (
    <>
      {GROUPS.map(({ title, note, styles }) => (
        <Group key={title} title={title} note={note}>
          <View className="gap-6">
            {styles.map(({ name, className, spec, use }) => (
              <View key={name} className="gap-1">
                <Text className={`${className} text-ink`}>How are you feeling today?</Text>
                <Text className="type-caption text-ink">
                  <Text className="type-caption-strong">{name}</Text> {spec}. {use}.
                </Text>
              </View>
            ))}
          </View>
        </Group>
      ))}
    </>
  ),
};
