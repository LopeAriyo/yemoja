import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text } from 'react-native';

import { Panel, Section } from './Panel';
import { TextButton } from './TextButton';

const meta = { title: 'Molecules/Section and panel' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Groups settings and charts below a heading. */
export const SectionWithPanel: Story = {
  render: () => (
    <Section title="Averages" action={<TextButton label="See all" onPress={() => undefined} />}>
      <Panel>
        <Text className="type-body text-ink">Average cycle length</Text>
        <Text className="type-body text-ink">Average period length</Text>
      </Panel>
    </Section>
  ),
};
