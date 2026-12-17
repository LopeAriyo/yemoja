import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import type { Connection, CycleStat, CycleView } from '@yemoja/contract';

import cycleView from '../../../test/fixtures/cycle-view.json';
import insights from '../../../test/fixtures/insights.json';
import { ConnectionCard } from './ConnectionCard';
import { CycleStats } from './CycleStats';
import { MostLogged } from './MostLogged';

const meta = { title: 'Organisms/Insights cards' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Averages: Story = {
  render: () => <CycleStats stats={insights.stats as CycleStat[]} statCycles={insights.statCycles} />,
};
export const AveragesWithNothingLogged: Story = { render: () => <CycleStats stats={[]} statCycles={0} /> };
/** Says what something can be a sign of, where that comes from, and never that someone has it. */
export const AConnection: Story = {
  render: () => (
    <ConnectionCard connection={insights.connections[0] as Connection} onShow={() => undefined} />
  ),
};
export const WhatWasLogged: Story = { render: () => <MostLogged view={cycleView as CycleView} /> };
