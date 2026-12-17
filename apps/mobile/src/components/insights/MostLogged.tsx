import type { CycleView } from '@yemoja/contract';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Panel } from '@/components/ui/Panel';
import { useColours } from '@/theme/ThemeProvider';

import { OptionGlyph } from './OptionGlyph';

const RING = 120;
const BAND = 11;

/** A ring for each thing, as full as the share of days it was logged on. */
export function MostLogged({ view }: { view: CycleView }) {
  const colours = useColours();
  const { mostLogged, days: all, today } = view;
  const daysSoFar = today ?? all.length;
  const tones = [colours['chart-high'], colours['chart-low'], colours['chart-third']];
  return (
    <Panel>
      <Text className="type-small text-ink">
        {mostLogged.length > 0
          ? `What you logged most, in days out of ${today === null ? `the ${daysSoFar} in this cycle` : `the ${daysSoFar} so far this cycle`}.`
          : 'Nothing logged in this cycle.'}
      </Text>
      {mostLogged.length > 0 && (
        <View className="flex-row flex-wrap items-center gap-x-6 gap-y-4">
          <Svg width={RING} height={RING} aria-hidden>
            {mostLogged.map(({ id, days }, index) => {
              const r = RING / 2 - BAND / 2 - index * (BAND + 5);
              const around = 2 * Math.PI * r;
              const ring = { cx: RING / 2, cy: RING / 2, r, strokeWidth: BAND, fill: 'none' };
              return [
                <Circle key={`${id}-track`} {...ring} stroke={colours.inset} />,
                <Circle
                  key={id}
                  {...ring}
                  stroke={tones[index]}
                  strokeLinecap="round"
                  strokeDasharray={`${(days / daysSoFar) * around} ${around}`}
                  transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
                />,
              ];
            })}
          </Svg>
          <View className="min-w-[140px] flex-1 gap-3">
            {mostLogged.map(({ id, label, days }, index) => (
              <View
                key={id}
                accessible
                role="img"
                aria-label={`${label}, ${days} ${days === 1 ? 'day' : 'days'}`}
                className="flex-row items-center gap-2">
                <View className="h-3 w-3 rounded-full" style={{ backgroundColor: tones[index] }} />
                <OptionGlyph id={id} size={20} />
                <Text className="type-small-strong flex-1 text-ink">{label}</Text>
                <Text className="type-h4 text-ink">{days}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </Panel>
  );
}
