import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface HeaderProps {
  title: string;
  left?: ReactNode;
  right?: ReactNode;
  children?: ReactNode;
}

export function Header({ title, left, right, children }: HeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View className="bg-surface" style={{ paddingTop: insets.top }}>
      <View className="h-16 items-center justify-center">
        <Text
          role="heading"
          aria-level={1}
          numberOfLines={1}
          className="px-16 font-display text-[19px] uppercase tracking-[3.2px] text-ink"
          maxFontSizeMultiplier={1.4}>
          {title}
        </Text>
        <View className="absolute bottom-0 left-2 top-0 justify-center">{left}</View>
        <View className="absolute bottom-0 right-2 top-0 justify-center">{right}</View>
      </View>
      {children}
    </View>
  );
}
