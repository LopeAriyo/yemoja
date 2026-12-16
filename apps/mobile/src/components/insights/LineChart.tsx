import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { toSmoothPath } from '@/lib/curve';
import { useColours } from '@/theme/ThemeProvider';

interface LineChartProps {
  label: string;
  /** One for each day. Null leaves a gap that the line carries on across. */
  values: (number | null)[];
  min: number;
  max: number;
  /** Lines across, each with a word for what that height means. */
  guides: { value: number; label: string }[];
  height?: number;
}

const PADDING = 12;
/** Keeps the words for each height clear of the line. */
const GUIDE_WIDTH = 64;

export function LineChart({ label, values, min, max, guides, height = 180 }: LineChartProps) {
  const colours = useColours();
  const [width, setWidth] = useState(0);
  const plotWidth = width - GUIDE_WIDTH;
  const slots = Math.max(1, values.length);
  const toX = (slot: number) => ((slot + 0.5) / slots) * plotWidth;
  const toY = (value: number) => PADDING + (1 - (value - min) / (max - min || 1)) * (height - PADDING * 2);

  const points = values.flatMap((value, slot) => (value === null ? [] : [{ x: toX(slot), y: toY(value) }]));

  return (
    <View
      role="img"
      aria-label={label}
      accessible
      style={{ height }}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
      {width > 0 && (
        <Svg width={width} height={height} aria-hidden>
          {guides.map(({ value }) => (
            <Line
              key={value}
              x1={0}
              x2={plotWidth}
              y1={toY(value)}
              y2={toY(value)}
              stroke={colours.chip}
              strokeWidth={1.5}
            />
          ))}
          <Path
            d={toSmoothPath(points)}
            fill="none"
            stroke={colours['chart-high']}
            strokeWidth={5}
            strokeLinecap="round"
          />
          {/* Dots mark the days that were logged. The line between is only a guide. */}
          {points.map(({ x, y }) => (
            <Circle key={x} cx={x} cy={y} r={slots > 10 ? 4 : 6.5} fill={colours['chart-high']} />
          ))}
        </Svg>
      )}
      {guides.map((guide) => (
        <Text
          key={guide.value}
          aria-hidden
          className="type-caption-strong absolute right-0 text-muted"
          style={{ top: toY(guide.value) - 8 }}
          maxFontSizeMultiplier={1.3}>
          {guide.label}
        </Text>
      ))}
    </View>
  );
}
