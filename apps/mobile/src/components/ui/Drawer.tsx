import { useEffect, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useColours } from '@/theme/ThemeProvider';

import { IconButton } from './IconButton';

interface DrawerProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

/** A pull this long, or this fast, closes it. Anything less springs back. */
const CLOSE_DISTANCE = 120;
const CLOSE_SPEED = 900;
const DURATION = 240;

/**
 * Slides up over the screen behind. Swiping down closes it, and so do the
 * close button and the space above, for anyone who cannot swipe.
 */
export function Drawer({ title, subtitle, onClose, children }: DrawerProps) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const colours = useColours();
  const duration = useReducedMotion() ? 0 : DURATION;
  const offset = useSharedValue(height);
  const scrolled = useSharedValue(0);
  /** Where the finger was when the list ran out and the drawer took over. */
  const grabbedAt = useSharedValue<number | null>(null);

  useEffect(() => {
    offset.set(withTiming(0, { duration }));
  }, [duration, offset]);

  const close = () => {
    'worklet';
    offset.set(
      withTiming(height, { duration }, (isFinished) => {
        if (isFinished) scheduleOnRN(onClose);
      }),
    );
  };

  const list = Gesture.Native();
  const pull = Gesture.Pan()
    .activeOffsetY([-10, 10])
    .simultaneousWithExternalGesture(list)
    .onUpdate(({ translationY }) => {
      if (scrolled.get() > 0) {
        grabbedAt.set(null);
        return;
      }
      const from = grabbedAt.get() ?? translationY;
      grabbedAt.set(from);
      offset.set(Math.max(0, translationY - from));
    })
    .onFinalize(({ velocityY }) => {
      const isPulled = offset.get() > 0;
      grabbedAt.set(null);
      if (isPulled && (offset.get() > CLOSE_DISTANCE || velocityY > CLOSE_SPEED)) close();
      else if (isPulled) offset.set(withTiming(0, { duration }));
    });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));
  const shadeStyle = useAnimatedStyle(() => ({ opacity: 1 - Math.min(1, offset.get() / height) }));

  return (
    <View className="flex-1 justify-end">
      <Animated.View style={[StyleSheet.absoluteFill, styles.shade, shadeStyle]}>
        <Pressable aria-hidden tabIndex={-1} className="flex-1" onPress={close} />
      </Animated.View>
      <GestureDetector gesture={pull}>
        {/* Styled inline: NativeWind classes do not reach Reanimated components. */}
        <Animated.View
          role="dialog"
          aria-label={title}
          aria-modal
          style={[
            styles.sheet,
            { backgroundColor: colours.page, maxHeight: height - insets.top - 40 },
            sheetStyle,
          ]}>
          <View className="items-center pt-3">
            <View className="h-1.5 w-12 rounded-full bg-chip" />
          </View>
          <View className="flex-row items-center justify-between gap-3 pb-2 pl-5 pr-3 pt-2">
            <View className="shrink">
              <Text role="heading" aria-level={1} className="type-h2 text-ink">
                {title}
              </Text>
              {subtitle && <Text className="type-small-strong text-muted">{subtitle}</Text>}
            </View>
            <IconButton icon="close" label="Close" onPress={close} isFilled />
          </View>
          <GestureDetector gesture={list}>
            <ScrollView
              bounces={false}
              overScrollMode="never"
              className="shrink"
              keyboardShouldPersistTaps="handled"
              scrollEventThrottle={16}
              onScroll={({ nativeEvent }) => scrolled.set(nativeEvent.contentOffset.y)}>
              <View className="gap-7 px-5 pt-3" style={{ paddingBottom: insets.bottom + 24 }}>
                {children}
              </View>
            </ScrollView>
          </GestureDetector>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  shade: { backgroundColor: 'rgba(15, 25, 38, 0.6)' },
  sheet: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
});
