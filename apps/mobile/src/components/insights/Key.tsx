import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

/** One entry in a legend. */
export function Key({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="flex-row items-center gap-1.5">
      {children}
      <Text className="type-caption text-ink">{label}</Text>
    </View>
  );
}
