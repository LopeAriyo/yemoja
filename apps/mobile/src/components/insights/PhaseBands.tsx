import type { PhaseBand } from '@yemoja/contract';
import { Text, View } from 'react-native';
import { Rect } from 'react-native-svg';

import { useColours } from '@/theme/ThemeProvider';

const GAP = 3;

interface PhaseBandsProps {
  bands: PhaseBand[];
  /** How many days the chart covers. */
  days: number;
  width: number;
  height: number;
  /** The phase today is in, which stands out. */
  current?: string;
}

/** Blocks behind a chart, one for each phase. Goes inside an Svg. */
export function PhaseBands({ bands, days, width, height, current }: PhaseBandsProps) {
  const colours = useColours();
  return bands.map(({ phase, from, to }) => (
    <Rect
      key={from}
      x={((from - 1) / days) * width + GAP / 2}
      y={0}
      width={Math.max(0, ((to - from + 1) / days) * width - GAP)}
      height={height}
      rx={8}
      fill={phase === current ? colours.chip : colours.inset}
    />
  ));
}

/** The shortest name that fits the shortest block, and how wide it comes out at this size. */
const LABELS: Record<string, { text: string; width: number }> = {
  Menstrual: { text: 'Period', width: 36 },
  Follicular: { text: 'Follicular', width: 52 },
  Ovulation: { text: 'Ovulation', width: 52 },
  Luteal: { text: 'Luteal', width: 36 },
};
const LABEL_GAP = 6;

const toLabel = (phase: string) => LABELS[phase] ?? { text: phase, width: 52 };

function placeLabels({ bands, days, width, current }: Omit<PhaseBandsProps, 'height'>) {
  const needed = bands.reduce((sum, { phase }) => sum + toLabel(phase).width + LABEL_GAP, 0);
  // A long cycle on a small phone has no room for all four, so it names the chosen one.
  const named = needed > width ? bands.filter(({ phase }) => phase === current) : bands;
  let end = -LABEL_GAP;
  return named.map(({ phase, from, to }) => {
    const label = toLabel(phase);
    const centre = ((from - 1 + to) / 2 / days) * width;
    const left = Math.min(Math.max(centre - label.width / 2, end + LABEL_GAP), width - label.width);
    end = left + label.width;
    return { ...label, from, left };
  });
}

/** The name of each phase under its block, nudged along where two would touch. */
export function PhaseLabels(props: Omit<PhaseBandsProps, 'height'>) {
  return (
    <View className="h-5" style={{ width: props.width }} aria-hidden>
      {placeLabels(props).map(({ text, from, left, width: labelWidth }) => (
        <Text
          key={from}
          className="absolute text-center font-semibold text-[10px] text-ink"
          style={{ left, width: labelWidth }}
          numberOfLines={1}
          ellipsizeMode="clip"
          maxFontSizeMultiplier={1}>
          {text}
        </Text>
      ))}
    </View>
  );
}
