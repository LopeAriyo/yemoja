import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text, View } from 'react-native';

import { Header } from '@/components/ui/Header';
import { IconButton } from '@/components/ui/IconButton';
import { DemoNote } from '@/components/ui/Screen';

import { Frame, Group, SCREENS } from './Sheet';
import { TabBar } from './TabBar';

const meta = { title: 'Organisms/Navigation', parameters: { isWide: true } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const stay = () => undefined;

const HEADERS = [
  {
    title: 'Tab',
    note: 'Settings and Account on every tab, with the demo note below.',
    header: (
      <Header
        title="Insights"
        right={
          <View className="flex-row">
            <IconButton isNarrow icon="settings" label="Settings" onPress={stay} />
            <IconButton isNarrow icon="user" label="Account" onPress={stay} />
          </View>
        }>
        <DemoNote />
      </Header>
    ),
  },
  {
    title: 'Opened over a tab',
    note: 'Close on the right. Delete on the left, when there is something to delete.',
    header: (
      <Header
        title="Journal entry"
        left={<IconButton icon="trash" label="Delete" onPress={stay} />}
        right={<IconButton icon="close" label="Close" onPress={stay} />}
      />
    ),
  },
  {
    title: 'Before the app',
    note: 'Sign up and sign in go back and not close.',
    header: (
      <Header title="Sign up" left={<IconButton icon="left" label="Back" onPress={stay} />}>
        <DemoNote />
      </Header>
    ),
  },
];

export const Headers: Story = {
  render: () => (
    <>
      {HEADERS.map(({ title, note, header }) => (
        <Group key={title} title={title} note={note}>
          <View className="max-w-[390px]">{header}</View>
        </Group>
      ))}
    </>
  ),
};

/** Five tabs with Home in the middle. The current one has a dot as well as a darker colour. */
export const Tabs: Story = {
  render: () => (
    <View className="max-w-[390px]">
      <TabBar current="home" />
    </View>
  ),
};

/** The bars stretch to the edges and what is between them stays in one column. */
export const AtEachWidth: Story = {
  render: () => (
    <View className="gap-8">
      {SCREENS.map(({ name, width }) => (
        <Frame key={name} name={name} width={width}>
          {HEADERS[0]!.header}
          <View className="h-24 w-full max-w-[560px] justify-center self-center px-5">
            <Text className="type-small text-ink">The screen goes here, up to 560 wide.</Text>
          </View>
          <TabBar current="insights" />
        </Frame>
      ))}
    </View>
  ),
};
