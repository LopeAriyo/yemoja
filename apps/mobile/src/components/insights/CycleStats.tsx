import type { CycleStat } from '@yemoja/contract';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Glyph } from '@/components/ui/Glyph';
import { Panel } from '@/components/ui/Panel';
import { useColours } from '@/theme/ThemeProvider';

const SIZE = 64;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const AROUND = 2 * Math.PI * RADIUS;

/** How much of an average cycle the figure takes up. The figure itself is written beside it. */
function Ring({ share, colour }: { share: number; colour: string }) {
  const colours = useColours();
  const ring = { cx: SIZE / 2, cy: SIZE / 2, r: RADIUS, strokeWidth: STROKE, fill: 'none' } as const;
  return (
    <Svg width={SIZE} height={SIZE} aria-hidden>
      <Circle {...ring} stroke={colours.inset} />
      {share > 0 && (
        <Circle
          {...ring}
          stroke={colour}
          strokeDasharray={`${Math.min(1, share) * AROUND} ${AROUND}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      )}
    </Svg>
  );
}

function Verdict({ isTypical }: { isTypical: boolean }) {
  const colours = useColours();
  return (
    <View
      className={`flex-row items-center gap-1 rounded-full px-3 py-1 ${isTypical ? 'bg-chip' : 'bg-primary'}`}>
      {isTypical && <Glyph name="tick" size={14} color={colours.ink} />}
      <Text className={`type-caption-strong ${isTypical ? 'text-ink' : 'text-on-primary'}`}>
        {isTypical ? 'Typical' : 'Not typical'}
      </Text>
    </View>
  );
}

const toDays = (days: number) => (days === 1 ? '1 day' : `${days} days`);

export function CycleStats({ stats, statCycles }: { stats: CycleStat[]; statCycles: number }) {
  const colours = useColours();
  const cycle = stats.find(({ id }) => id === 'cycle')?.days;
  if (!cycle) {
    return (
      <Panel>
        <Text className="type-body text-ink">Your averages show up here once you’ve logged two periods.</Text>
      </Panel>
    );
  }
  return (
    <Panel>
      <Text className="type-small text-ink">
        {statCycles === 1
          ? 'Based on your last cycle. Averages get better as you log more.'
          : `Averages from your last ${statCycles} cycles.`}
      </Text>
      {stats.map(({ id, label, days, note, isTypical }) => (
        <View key={id} className="flex-row items-center gap-4">
          <Ring
            share={days / cycle}
            colour={id === 'period' ? colours.period : id === 'cycle' ? colours['chart-low'] : colours.ink}
          />
          <View className="flex-1">
            <Text className="type-small-strong text-ink">{label}</Text>
            <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1">
              <Text className="type-h1 text-ink">{toDays(days)}</Text>
              {isTypical !== null && <Verdict isTypical={isTypical} />}
            </View>
            <Text className="type-caption text-ink">{note}</Text>
          </View>
        </View>
      ))}
      {stats.some(({ isTypical }) => isTypical === false) && (
        <Text className="type-small text-ink">
          Not typical isn’t a diagnosis. The NHS suggests seeing a GP if your periods are irregular.
        </Text>
      )}
    </Panel>
  );
}
