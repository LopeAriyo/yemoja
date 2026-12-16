import type { CycleView } from '@yemoja/contract';
import { useState } from 'react';
import { View, type AccessibilityActionEvent, type ViewProps } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { G, Line, Path } from 'react-native-svg';

import { Droplet } from '@/components/ui/Droplet';
import { Face, isMood } from '@/components/ui/Face';
import { soften, toSmoothPath } from '@/lib/curve';
import { tick } from '@/lib/haptics';
import { useColours } from '@/theme/ThemeProvider';

import { Battery } from './Battery';
import { PhaseBands, PhaseLabels } from './PhaseBands';

type HormoneId = CycleView['hormones'][number]['id'];
/** Each part of the graph that can be switched off. */
export type LayerId = HormoneId | 'mood' | 'energy' | 'period';

/** Most differ by dash as well as colour. Mood also carries the face, and any line can be hidden. */
export const LINES = {
  mood: { colour: 'chart-high', width: 2.5, dash: undefined },
  oestrogen: { colour: 'task', width: 2.5, dash: undefined },
  progesterone: { colour: 'change', width: 2.5, dash: '10 6' },
  lh: { colour: 'period', width: 2.5, dash: '1 6' },
  fsh: { colour: 'symptom', width: 2.5, dash: '10 5 1 5' },
} as const satisfies Record<HormoneId | 'mood', { colour: string; width: number; dash: string | undefined }>;

const PLOT = { top: 22, height: 168 };
const PERIOD_TOP = 214;
const ENERGY_TOP = 240;
const HEIGHT = 270;
const FACE = 34;
const SCORE_STEPS = 4;

const toY = (share: number) => PLOT.top + (1 - share) * PLOT.height;
const toMoodY = (score: number) => toY((score - 1) / SCORE_STEPS);

/** The face and the words give the mood as logged. Only the line is softened. */
const getMoodLine = ({ days }: CycleView) => soften(days.map(({ score }) => score));

interface LayersProps {
  view: CycleView;
  width: number;
  hidden: LayerId[];
  phase: string | undefined;
}

/** Everything that stays still while a finger moves across it. */
function Layers({ view, width, hidden, phase }: LayersProps) {
  const colours = useColours();
  const { days, bands, hormones } = view;
  const slot = width / days.length;
  const toX = (day: number) => (day - 0.5) * slot;
  const droplet = Math.min(20, slot * 1.7);
  const line = (id: keyof typeof LINES) => ({
    fill: 'none',
    stroke: colours[LINES[id].colour],
    strokeWidth: LINES[id].width,
    strokeDasharray: LINES[id].dash,
    strokeLinecap: 'round' as const,
  });
  const moods = getMoodLine(view).flatMap((score, index) =>
    score === null ? [] : [{ x: toX(index + 1), y: toMoodY(score) }],
  );

  return (
    <>
      <Svg width={width} height={HEIGHT} aria-hidden>
        <PhaseBands bands={bands} days={days.length} width={width} height={HEIGHT} current={phase} />
        {hormones
          .filter(({ id }) => !hidden.includes(id))
          .map(({ id, points }) => (
            <Path
              key={id}
              d={toSmoothPath(points.map(({ day, level }) => ({ x: toX(day), y: toY(level) })))}
              {...line(id)}
            />
          ))}
        {!hidden.includes('mood') && <Path d={toSmoothPath(moods)} {...line('mood')} />}
        {!hidden.includes('energy') &&
          days.map(({ date, energy }, index) =>
            energy ? (
              <G key={date} transform={`translate(${toX(index + 1)} ${ENERGY_TOP})`}>
                <Battery level={energy} width={Math.min(11, slot * 0.72)} />
              </G>
            ) : null,
          )}
      </Svg>
      {!hidden.includes('period') &&
        days.map(({ date, flow }, index) =>
          flow ? (
            <View
              key={date}
              className="absolute"
              style={{ left: toX(index + 1) - droplet / 2, top: PERIOD_TOP + (20 - droplet) / 2 }}>
              <Droplet flow={flow} size={droplet} />
            </View>
          ) : null,
        )}
      <View className="pt-1.5">
        <PhaseLabels bands={bands} days={days.length} width={width} current={phase} />
      </View>
    </>
  );
}

interface MarkerProps {
  view: CycleView;
  width: number;
  day: number;
  hasMood: boolean;
}

/** The line that follows the finger, with the face of the day it is on. */
function Marker({ view, width, day, hasMood }: MarkerProps) {
  const colours = useColours();
  const { mood } = view.days[day - 1]!;
  const score = getMoodLine(view)[day - 1] ?? null;
  const x = ((day - 0.5) / view.days.length) * width;
  return (
    <>
      <Svg width={width} height={HEIGHT} style={{ position: 'absolute' }} aria-hidden>
        <Line x1={x} x2={x} y1={0} y2={HEIGHT} stroke={colours.ink} strokeWidth={2} />
      </Svg>
      {hasMood && isMood(mood) && score !== null && (
        <View
          className="absolute"
          style={{
            // Stays inside the graph on the first and last days.
            left: Math.min(Math.max(0, x - FACE / 2), width - FACE),
            top: toMoodY(score) - FACE / 2,
          }}>
          <Face mood={mood} size={FACE} />
        </View>
      )}
    </>
  );
}

type KeyDownEvent = Parameters<NonNullable<ViewProps['onKeyDown']>>[0];
const KEY_STEPS: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };

interface CycleChartProps extends Omit<LayersProps, 'width'> {
  day: number;
  onSelectDay: (day: number) => void;
  /** Read out by screen readers in place of the bare day number. */
  valueText: string;
}

/** Mood over the usual hormones, with the period and energy of each day along the bottom. */
export function CycleChart({ day, onSelectDay, valueText, ...layers }: CycleChartProps) {
  const [width, setWidth] = useState(0);
  const length = layers.view.days.length;

  const select = (next: number) => {
    const within = Math.min(length, Math.max(1, next));
    if (within === day) return;
    onSelectDay(within);
    tick();
  };
  const selectAt = (x: number) => select(Math.ceil((x / width) * length));

  // Sideways only, so the page still scrolls from anywhere on the chart.
  const pan = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-6, 6])
    .failOffsetY([-12, 12])
    .onStart(({ x }) => selectAt(x))
    .onUpdate(({ x }) => selectAt(x));
  const tap = Gesture.Tap()
    .runOnJS(true)
    .onEnd(({ x }) => selectAt(x));

  const handleAction = (event: AccessibilityActionEvent) =>
    select(day + (event.nativeEvent.actionName === 'increment' ? 1 : -1));
  const handleKeyDown = (event: KeyDownEvent) => {
    const change = KEY_STEPS[event.nativeEvent.key];
    if (!change) return;
    event.preventDefault();
    select(day + change);
  };

  return (
    <View testID="cycle-chart" onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
      {width > 0 && (
        <GestureDetector gesture={Gesture.Race(pan, tap)} touchAction="pan-y">
          <View
            accessible
            role="slider"
            aria-label="Day of your cycle"
            aria-valuemin={1}
            aria-valuemax={length}
            aria-valuenow={day}
            aria-valuetext={valueText}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={handleAction}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            style={{ width }}>
            <Layers {...layers} width={width} />
            <Marker view={layers.view} width={width} day={day} hasMood={!layers.hidden.includes('mood')} />
          </View>
        </GestureDetector>
      )}
    </View>
  );
}
