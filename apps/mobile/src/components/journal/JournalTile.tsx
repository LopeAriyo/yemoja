import type { ReactNode } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';

import { Glyph } from '@/components/ui/Glyph';
import { isGlyph, type GlyphName } from '@/components/ui/glyphs';
import { useColours } from '@/theme/ThemeProvider';

interface JournalTileProps {
  id: string;
  name: string;
  description?: string;
  onPress: () => void;
  /** Set when the tile is a choice and not a way in. */
  isSelected?: boolean;
  hint?: string;
}

/** A large drawing runs off the corner, as on the cards in the first Figma design. */
export function JournalTile({ id, name, description, onPress, isSelected, hint }: JournalTileProps) {
  const colours = useColours();
  const glyph: GlyphName = isGlyph(id) ? id : 'general';
  const text = isSelected ? 'text-on-primary' : 'text-ink';
  return (
    <Pressable
      role={isSelected === undefined ? 'button' : 'checkbox'}
      aria-checked={isSelected}
      aria-label={hint ?? [name, description].filter(Boolean).join('. ')}
      onPress={onPress}
      className={`min-h-[180px] flex-1 overflow-hidden rounded-3xl p-4 ${description ? 'pb-24' : ''} active:opacity-80 ${isSelected ? 'bg-primary' : 'bg-surface'}`}>
      <View className="absolute -bottom-4 -right-4">
        <Glyph name={glyph} size={104} color={isSelected ? colours.page : colours.primary} />
      </View>
      <Text className={`type-h4 ${text}`}>{name}</Text>
      {description && <Text className={`type-small mt-1 ${text}`}>{description}</Text>}
    </Pressable>
  );
}

/** Narrower than this, or with larger text, long names such as Endometriosis would break. */
const NARROWEST_PAIR = 370;

/** Two to a row, or one where there is no room. An odd one out keeps its width. */
export function TileGrid({ children }: { children: ReactNode[] }) {
  const { width, fontScale } = useWindowDimensions();
  if (width < NARROWEST_PAIR || fontScale > 1.1) return <View className="gap-3">{children}</View>;
  return (
    <View className="gap-3">
      {Array.from({ length: Math.ceil(children.length / 2) }, (_, row) => (
        <View key={row} className="flex-row gap-3">
          <View className="flex-1">{children[row * 2]}</View>
          <View className="flex-1">{children[row * 2 + 1]}</View>
        </View>
      ))}
    </View>
  );
}
