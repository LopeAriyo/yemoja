import { EnergyLevel } from '@yemoja/contract';
import { Rect } from 'react-native-svg';

import { useColours } from '@/theme/ThemeProvider';

export const BATTERY_HEIGHT = 20;
const CAP = 2.5;
const EDGE = 1.5;

/** Fuller with more energy. Goes inside an Svg, centred on 0. */
export function Battery({ level, width }: { level: EnergyLevel; width: number }) {
  const { ink } = useColours();
  const body = BATTERY_HEIGHT - CAP;
  const share = (EnergyLevel.options.indexOf(level) + 1) / EnergyLevel.options.length;
  const fill = (body - EDGE) * share;
  return (
    <>
      <Rect x={-width / 4} y={0} width={width / 2} height={CAP} fill={ink} />
      <Rect
        x={-width / 2 + EDGE / 2}
        y={CAP}
        width={width - EDGE}
        height={body - EDGE / 2}
        rx={1.5}
        fill="none"
        stroke={ink}
        strokeWidth={EDGE}
      />
      <Rect
        x={-width / 2 + EDGE / 2}
        y={BATTERY_HEIGHT - fill}
        width={width - EDGE}
        height={fill - EDGE / 2}
        rx={1}
        fill={ink}
      />
    </>
  );
}
