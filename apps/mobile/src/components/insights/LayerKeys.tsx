import type { CycleView } from '@yemoja/contract';
import { Pressable, Text, View } from 'react-native';
import Svg, { G, Line } from 'react-native-svg';

import { Droplet } from '@/components/ui/Droplet';
import { useColours } from '@/theme/ThemeProvider';

import { Battery, BATTERY_HEIGHT } from './Battery';
import { LINES, type LayerId } from './CycleChart';

const BATTERY_WIDTH = 11;

function Swatch({ id }: { id: LayerId }) {
  const colours = useColours();
  if (id === 'period') return <Droplet flow="medium" size={20} />;
  if (id === 'energy') {
    return (
      <Svg width={BATTERY_WIDTH} height={BATTERY_HEIGHT} aria-hidden>
        <G transform={`translate(${BATTERY_WIDTH / 2} 0)`}>
          <Battery level="energy_steady" width={BATTERY_WIDTH} />
        </G>
      </Svg>
    );
  }
  const { colour, width, dash } = LINES[id];
  return (
    <Svg width={26} height={6} aria-hidden>
      <Line
        x1={3}
        x2={23}
        y1={3}
        y2={3}
        stroke={colours[colour]}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={dash}
      />
    </Svg>
  );
}

interface LayerKeysProps {
  hormones: CycleView['hormones'];
  hidden: LayerId[];
  onToggle: (id: LayerId) => void;
}

/** The legend, where tapping a name hides or shows it. */
export function LayerKeys({ hormones, hidden, onToggle }: LayerKeysProps) {
  const layers: { id: LayerId; label: string }[] = [
    { id: 'mood', label: 'Mood' },
    ...hormones,
    { id: 'period', label: 'Period' },
    { id: 'energy', label: 'Energy' },
  ];
  return (
    <View role="group" aria-label="Show on the graph" className="flex-row flex-wrap gap-2">
      {layers.map(({ id, label }) => {
        const isShown = !hidden.includes(id);
        return (
          <Pressable
            key={id}
            role="checkbox"
            aria-checked={isShown}
            aria-label={label}
            onPress={() => onToggle(id)}
            className={`min-h-11 flex-row items-center gap-2 rounded-full px-3.5 active:opacity-80 ${isShown ? 'bg-inset' : ''}`}>
            <View style={{ opacity: isShown ? 1 : 0.35 }}>
              <Swatch id={id} />
            </View>
            <Text className={`type-caption-strong ${isShown ? 'text-ink' : 'text-muted line-through'}`}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
