import type { Flow } from '@yemoja/contract';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type AccessibilityActionEvent, type ViewProps } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { Droplet } from '@/components/ui/Droplet';
import { tick } from '@/lib/haptics';
import { dayToPoint, dayToProgress, pointToDay, SWEEP } from '@/lib/wheel';
import { useColours } from '@/theme/ThemeProvider';

interface CycleWheelProps {
  length: number;
  selectedDay: number;
  onSelectDay: (day: number) => void;
  /** Read out by screen readers in place of the bare day number. */
  valueText: string;
  size: number;
  /** The tracked days, each shown as a droplet. */
  flows: (Flow | null)[];
  renderCard: (size: number) => ReactNode;
}

type KeyDownEvent = Parameters<NonNullable<ViewProps['onKeyDown']>>[0];

const HANDLE = 20;
const LARGEST_DROP = 30;

/** Everything is a share of the width, so the ring fits any phone. */
function getGeometry(size: number) {
  const radius = size / 2 - 22;
  const end = dayToPoint(2, 2, radius);
  return {
    centre: size / 2,
    radius,
    card: Math.round(size * 0.68),
    arcLength: radius * SWEEP,
    arc: `M ${size / 2} ${size / 2 - radius} A ${radius} ${radius} 0 1 1 ${size / 2 + end.x} ${size / 2 + end.y}`,
  };
}

const KEY_STEPS: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
const SPRING = { damping: 22, stiffness: 180, overshootClamping: true };

const AnimatedPath = Animated.createAnimatedComponent(Path);

export function CycleWheel({
  length,
  selectedDay,
  onSelectDay,
  valueText,
  size,
  flows,
  renderCard,
}: CycleWheelProps) {
  const { centre, radius, card, arcLength, arc } = getGeometry(size);
  // Touches on the card belong to the page, so it can still be scrolled.
  const isOnRing = (x: number, y: number) => {
    'worklet';
    return Math.hypot(x - centre, y - centre) > card / 2;
  };
  const colours = useColours();
  // Longer cycles have less room for each day.
  const drop = Math.min(LARGEST_DROP, (arcLength / length) * 1.05);
  const isOnDrop = Boolean(flows[selectedDay - 1]);
  const handle = isOnDrop ? Math.max(HANDLE, drop + 12) : HANDLE;
  const reducedMotion = useReducedMotion();
  const day = useSharedValue(selectedDay);
  const isDragging = useSharedValue(false);

  const selectDay = (next: number) => {
    onSelectDay(next);
    tick();
  };

  // Covers changes from outside the gesture: the keyboard and screen reader
  // actions. During a drag the finger already owns the value.
  useEffect(() => {
    if (isDragging.get()) return;
    day.set(reducedMotion ? selectedDay : withSpring(selectedDay, SPRING));
  }, [day, isDragging, reducedMotion, selectedDay]);

  // Only a drag reports days. A spring passing over them would otherwise
  // select every day on its way.
  useAnimatedReaction(
    () => Math.round(day.get()),
    (next, previous) => {
      if (previous !== null && next !== previous && isDragging.get()) scheduleOnRN(selectDay, next);
    },
  );

  const pan = Gesture.Pan()
    .minDistance(0)
    .onTouchesDown((event, manager) => {
      const touch = event.allTouches[0];
      if (touch && !isOnRing(touch.x, touch.y)) manager.fail();
    })
    .onBegin((event) => {
      if (!isOnRing(event.x, event.y)) return;
      isDragging.set(true);
      day.set(pointToDay(event.x - centre, event.y - centre, length));
    })
    .onUpdate((event) => {
      if (!isDragging.get()) return;
      const next = pointToDay(event.x - centre, event.y - centre, length);
      // Crossing the gap at the top would jump between the first and last day.
      if (Math.abs(next - day.get()) < length / 2) day.set(next);
    })
    .onFinalize(() => {
      if (!isDragging.get()) return;
      isDragging.set(false);
      const settled = Math.round(day.get());
      day.set(reducedMotion ? settled : withSpring(settled, SPRING));
    });

  const handleStyle = useAnimatedStyle(() => {
    const { x, y } = dayToPoint(day.get(), length, radius);
    return { transform: [{ translateX: x }, { translateY: y }] };
  });

  const arcProps = useAnimatedProps(() => ({
    strokeDashoffset: arcLength * (1 - dayToProgress(day.get(), length)),
  }));

  const step = (change: number) => {
    const next = Math.min(length, Math.max(1, selectedDay + change));
    if (next !== selectedDay) selectDay(next);
  };

  const handleAction = (event: AccessibilityActionEvent) => {
    step(event.nativeEvent.actionName === 'increment' ? 1 : -1);
  };

  const handleKeyDown = (event: KeyDownEvent) => {
    const change = KEY_STEPS[event.nativeEvent.key];
    if (!change) return;
    event.preventDefault();
    step(change);
  };

  return (
    <GestureDetector gesture={pan}>
      <View
        accessible
        role="slider"
        aria-label="Cycle day"
        aria-valuemin={1}
        aria-valuemax={length}
        aria-valuenow={selectedDay}
        aria-valuetext={valueText}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={handleAction}
        className="items-center justify-center rounded-full"
        style={{ width: size, height: size }}
        tabIndex={0}
        onKeyDown={handleKeyDown}>
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Path d={arc} stroke={colours.chip} strokeWidth={6} strokeLinecap="round" fill="none" />
          <AnimatedPath
            d={arc}
            stroke={colours.primary}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={[arcLength, arcLength]}
            fill="none"
            animatedProps={arcProps}
          />
        </Svg>
        <View pointerEvents="none">{renderCard(card)}</View>
        {/* Styled inline: NativeWind classes do not reach Reanimated components. */}
        <Animated.View
          style={[
            styles.handle,
            {
              width: handle,
              height: handle,
              left: centre - handle / 2,
              top: centre - handle / 2,
              // On a period day it opens up, so the droplet stays in view.
              backgroundColor: isOnDrop ? colours.field : colours.ink,
              borderColor: colours.ink,
            },
            handleStyle,
          ]}
        />
        {flows.map((flow, index) => {
          if (!flow) return null;
          const { x, y } = dayToPoint(index + 1, length, radius);
          return (
            <View
              key={index}
              pointerEvents="none"
              className="absolute"
              style={{ left: centre + x - drop / 2, top: centre + y - drop / 2 }}>
              <Droplet flow={flow} size={drop} />
            </View>
          );
        })}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  handle: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 3,
  },
});
