import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

interface SectionProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export function Section({ title, action, children }: SectionProps) {
  return (
    <View className="gap-3">
      <View className="min-h-11 flex-row items-center justify-between gap-3">
        <Text role="heading" aria-level={2} className="type-h3 shrink text-ink">
          {title}
        </Text>
        {action}
      </View>
      {children}
    </View>
  );
}

/** The block that groups settings and charts. */
export function Panel({ children }: { children: ReactNode }) {
  return <View className="gap-5 rounded-3xl bg-surface p-5">{children}</View>;
}
