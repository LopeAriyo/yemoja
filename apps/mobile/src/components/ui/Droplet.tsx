import type { Flow } from '@yemoja/contract';
import Svg, { G, Path } from 'react-native-svg';

import { FLOW_COLOURS } from '@/lib/labels';
import { useColours } from '@/theme/ThemeProvider';

const BODY = 'M20 3C20 3 7 16 7 25a13 13 0 0 0 26 0C33 16 20 3 20 3z';
/** It grows with the flow as well as darkening, so colour is never the only clue. */
const SCALES: Record<Flow, number> = { light: 0.64, medium: 0.76, heavy: 0.88, super_heavy: 1 };

interface DropletProps {
  flow: Flow | 'predicted';
  /** The space it takes up at every level, so droplets line up. */
  size?: number;
}

/**
 * A predicted one is only an outline, because it has not happened. Decorative.
 * Whatever holds it carries the label.
 */
export function Droplet({ flow, size = 40 }: DropletProps) {
  const colours = useColours();
  const isPredicted = flow === 'predicted';
  const scale = SCALES[isPredicted ? 'medium' : flow];
  const colour = isPredicted ? colours.predicted : colours[FLOW_COLOURS[flow]];
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <G transform={`translate(${20 * (1 - scale)} ${20 * (1 - scale)}) scale(${scale})`}>
        {/* The stroke also rounds off the tip of a filled one. */}
        <Path
          d={BODY}
          fill={isPredicted ? 'none' : colour}
          stroke={colour}
          strokeWidth={isPredicted ? 3.5 : 3}
          strokeLinejoin="round"
        />
      </G>
    </Svg>
  );
}
