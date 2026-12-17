import type { ReactNode } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';

import { useColours } from '@/theme/ThemeProvider';

import { Face, isMood } from './Face';
import { Glyph } from './Glyph';
import { isGlyph } from './glyphs';

interface IconTileProps {
  label: string;
  isSelected?: boolean;
  onPress: () => void;
  /** Left out, the tile is a plain button. */
  role?: 'radio' | 'checkbox';
  hint?: string;
  /** Fills the column it is in. */
  isFluid?: boolean;
  children: ReactNode;
}

/** An icon in a circle with its name below. */
export function IconTile({
  label,
  isSelected = false,
  onPress,
  role,
  hint,
  isFluid,
  children,
}: IconTileProps) {
  return (
    <Pressable
      role={role ?? 'button'}
      aria-checked={role ? isSelected : undefined}
      aria-label={hint ?? label}
      onPress={onPress}
      className={`items-center gap-1.5 active:opacity-70 ${isFluid ? 'w-full' : 'w-[76px]'}`}>
      <View
        className={`h-16 w-16 items-center justify-center rounded-full ${isSelected ? 'bg-primary' : 'bg-chip'}`}>
        {children}
      </View>
      <Text
        // One long word may run a little wide. Two words wrap, so neighbours never touch.
        className={`${label.includes(' ') ? 'px-1' : '-mx-1'} text-center text-ink ${isSelected ? 'type-caption-strong' : 'type-caption'}`}
        maxFontSizeMultiplier={1.4}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Below this, four to a row would squash the longer names. */
const NARROWEST_FOUR = 370;
const TABLET = 600;

interface IconChoicesProps<Id extends string> {
  label: string;
  options: { id: Id; label: string }[];
  selected: readonly string[];
  onToggle: (id: Id) => void;
  pick: 'one' | 'many';
  isLabelHidden?: boolean;
}

export function IconChoices<Id extends string>({
  label,
  options,
  selected,
  onToggle,
  pick,
  isLabelHidden,
}: IconChoicesProps<Id>) {
  const colours = useColours();
  const { width } = useWindowDimensions();
  const tileWidth = width < NARROWEST_FOUR ? '33.33%' : width < TABLET ? '25%' : 92;
  return (
    <View role={pick === 'one' ? 'radiogroup' : 'group'} aria-label={label} className="gap-3">
      {!isLabelHidden && <Text className="type-body-strong text-ink">{label}</Text>}
      <View className="flex-row flex-wrap gap-y-4">
        {options.map((option) => {
          const isSelected = selected.includes(option.id);
          return (
            <View key={option.id} style={{ width: tileWidth }}>
              <IconTile
                isFluid
                label={option.label}
                role={pick === 'one' ? 'radio' : 'checkbox'}
                isSelected={isSelected}
                onPress={() => onToggle(option.id)}>
                {isMood(option.id) ? (
                  <Face mood={option.id} size={isSelected ? 48 : 64} />
                ) : (
                  isGlyph(option.id) && (
                    <Glyph
                      name={option.id}
                      size={30}
                      color={isSelected ? colours['on-primary'] : colours.ink}
                    />
                  )
                )}
              </IconTile>
            </View>
          );
        })}
      </View>
    </View>
  );
}
