import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  label?: string;
  /** Solid is the strongest thing on a screen, so there is only ever one. */
  tone?: 'plain' | 'solid';
}

const TONES = { plain: 'bg-surface', solid: 'bg-primary' };

export function Card({ children, onPress, label, tone = 'plain' }: CardProps) {
  const shape = `rounded-3xl p-5 ${TONES[tone]}`;
  if (!onPress) return <View className={shape}>{children}</View>;
  return (
    <Pressable role="button" aria-label={label} onPress={onPress} className={`${shape} active:opacity-80`}>
      {children}
    </Pressable>
  );
}
