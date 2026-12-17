import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Glyph } from '@/components/ui/Glyph';
import { GLYPHS, type GlyphName } from '@/components/ui/glyphs';
import { Icon, ICONS, type IconName } from '@/components/ui/Icon';
import { useColours } from '@/theme/ThemeProvider';

import { Group } from './Sheet';

const meta = { title: 'Atoms/Icons', parameters: { isWide: true } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** The same frame for all of them, so one can be swapped for another. */
function Cell({ name, children }: { name: string; children: ReactNode }) {
  return (
    <View className="w-28 items-center gap-2">
      <View className="h-8 w-8 items-center justify-center">{children}</View>
      <Text className="type-caption text-center text-ink">{name.replaceAll('_', ' ')}</Text>
    </View>
  );
}

/** For getting around and doing things. Feather, 24 by 24 with a 2 wide line. */
export const LineIcons: Story = {
  render: () => (
    <Group title="Line icons" note='Used as <Icon name="calendar" />.'>
      <View className="flex-row flex-wrap gap-y-6">
        {(Object.keys(ICONS) as IconName[]).map((name) => (
          <Cell key={name} name={name}>
            <Icon name={name} size={24} />
          </Cell>
        ))}
      </View>
    </Group>
  ),
};

function FilledSheet() {
  const colours = useColours();
  return (
    <Group
      title="Filled icons"
      note='Used as <Glyph name="bloating" />. The names are the ids in the API, with underscores for spaces, so an option finds its own icon.'>
      <View className="flex-row flex-wrap gap-y-6">
        {(Object.keys(GLYPHS) as GlyphName[]).map((name) => (
          <Cell key={name} name={name}>
            <Glyph name={name} size={24} color={colours.ink} />
          </Cell>
        ))}
      </View>
    </Group>
  );
}

/** For what someone logs, such as symptoms, tasks and journals. */
export const FilledIcons: Story = { render: () => <FilledSheet /> };
