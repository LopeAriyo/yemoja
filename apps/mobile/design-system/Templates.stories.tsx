import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { EntryScreen } from '@/components/ui/EntryScreen';
import { ModalScreen, TabScreen } from '@/components/ui/Screen';

import { Frame, SCREENS } from './Sheet';
import { TabBar } from './TabBar';

const meta = { title: 'Templates/Screens', parameters: { isWide: true } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const stay = () => undefined;

/** Marks out the column that everything on a screen sits in. */
const Column = () => (
  <>
    {['First section', 'Second section'].map((label) => (
      <View key={label} className="h-40 items-center justify-center rounded-3xl bg-surface">
        <Text className="type-small-strong text-ink">{label}</Text>
      </View>
    ))}
  </>
);

const AtEveryWidth = ({ children }: { children: ReactNode }) => (
  <View className="gap-8">
    {SCREENS.map((screen) => (
      <Frame key={screen.name} {...screen}>
        {children}
      </Frame>
    ))}
  </View>
);

/** For the five tabs. Start from `TabScreen`. */
export const Tab: Story = {
  render: () => (
    <AtEveryWidth>
      <TabScreen title="Title" footer={<TabBar current="home" />}>
        <Column />
      </TabScreen>
    </AtEveryWidth>
  ),
};

/** For adding and changing one thing over a tab. Start from `ModalScreen`. */
export const Form: Story = {
  render: () => (
    <AtEveryWidth>
      <ModalScreen title="Title" onDelete={stay} footer={<Button label="Save" onPress={stay} />}>
        <Column />
      </ModalScreen>
    </AtEveryWidth>
  ),
};

/** For sign up and sign in. Start from `EntryScreen`. */
export const Entry: Story = {
  render: () => (
    <AtEveryWidth>
      <EntryScreen title="Title" onBack={stay} footer={<Button label="Next" onPress={stay} />}>
        <Column />
      </EntryScreen>
    </AtEveryWidth>
  ),
};
