import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useColours } from '@/theme/ThemeProvider';

import { Glyph } from './Glyph';
import { isGlyph } from './glyphs';

interface DisclosureProps {
  /** Finds the icon. */
  id: string;
  label: string;
  /** What is inside, said in a few words while it is closed. */
  summary?: string;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export function Disclosure({ id, label, summary, isOpen, onToggle, children }: DisclosureProps) {
  const colours = useColours();
  return (
    <View className="rounded-3xl bg-surface">
      <Pressable
        role="button"
        aria-expanded={isOpen}
        aria-label={[label, summary].filter(Boolean).join('. ')}
        onPress={onToggle}
        className="min-h-16 flex-row items-center gap-3 px-5 py-3 active:opacity-70">
        {isGlyph(id) && <Glyph name={id} size={26} color={colours.primary} />}
        <View className="flex-1">
          <Text className="type-body-strong text-ink">{label}</Text>
          {!!summary && (
            <Text className="type-small text-muted" numberOfLines={1}>
              {summary}
            </Text>
          )}
        </View>
        <View style={{ transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}>
          <Glyph name="more" size={24} color={colours.ink} />
        </View>
      </Pressable>
      {isOpen && <View className="gap-5 px-4 pb-5 pt-1">{children}</View>}
    </View>
  );
}
