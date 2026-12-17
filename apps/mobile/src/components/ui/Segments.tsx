import { Pressable, Text, View } from 'react-native';

interface SegmentsProps<Id extends string> {
  label: string;
  options: { id: Id; label: string }[];
  selected: Id;
  onSelect: (id: Id) => void;
  /** For when it sits on a panel, which is already the surface colour. */
  isInset?: boolean;
}

/** Switches between views of the same thing. */
export function Segments<Id extends string>({
  label,
  options,
  selected,
  onSelect,
  isInset = false,
}: SegmentsProps<Id>) {
  return (
    <View
      role="radiogroup"
      aria-label={label}
      className={`flex-row rounded-full p-1 ${isInset ? 'bg-inset' : 'bg-surface'}`}>
      {options.map((option) => {
        const isSelected = option.id === selected;
        return (
          <Pressable
            key={option.id}
            role="radio"
            aria-checked={isSelected}
            aria-label={option.label}
            onPress={() => onSelect(option.id)}
            className={`min-h-11 flex-1 items-center justify-center rounded-full px-1 active:opacity-80 ${isSelected ? 'bg-primary' : ''}`}>
            <Text
              className={`type-small-strong text-center ${isSelected ? 'text-on-primary' : 'text-ink'}`}
              maxFontSizeMultiplier={1.3}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
