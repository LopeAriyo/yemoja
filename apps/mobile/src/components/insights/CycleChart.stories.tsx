import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import type { CycleView } from '@yemoja/contract';
import { useState } from 'react';
import { View } from 'react-native';

import { Panel } from '@/components/ui/Panel';

import cycleView from '../../../test/fixtures/cycle-view.json';
import { CycleChart, type LayerId } from './CycleChart';
import { LayerKeys } from './LayerKeys';

const view = cycleView as CycleView;

function Example({ hidden: first = [] }: { hidden?: LayerId[] }) {
  const [day, setDay] = useState(26);
  const [hidden, setHidden] = useState(first);
  const phase = view.bands.find(({ from, to }) => day >= from && day <= to)?.phase;
  return (
    <Panel>
      <View>
        <CycleChart
          view={view}
          day={day}
          onSelectDay={setDay}
          hidden={hidden}
          valueText={`Day ${day}. ${phase}`}
          phase={phase}
        />
      </View>
      <LayerKeys
        hormones={view.hormones}
        hidden={hidden}
        onToggle={(id) =>
          setHidden(hidden.includes(id) ? hidden.filter((item) => item !== id) : [...hidden, id])
        }
      />
    </Panel>
  );
}

const meta = { title: 'Organisms/Cycle graph', component: Example } satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Mood, hormones, period and energy on one graph. Drag across it, or use the arrow keys. */
export const Everything: Story = {};
export const MoodAndPeriod: Story = {
  args: { hidden: ['oestrogen', 'progesterone', 'lh', 'fsh', 'energy'] },
};
