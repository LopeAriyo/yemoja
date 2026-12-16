import { Pressable, Text, View } from 'react-native';

interface ChipProps {
  label: string;
  isSelected: boolean;
  role: 'radio' | 'checkbox';
  onPress: () => void;
}

export function Chip({ label, isSelected, role, onPress }: ChipProps) {
  return (
    <Pressable
      role={role}
      aria-checked={isSelected}
      aria-label={label}
      onPress={onPress}
      className={`min-h-11 justify-center rounded-full px-4 active:opacity-80 ${isSelected ? 'bg-primary' : 'bg-chip'}`}>
      <Text className={isSelected ? 'type-small-strong text-on-primary' : 'type-small text-ink'}>
        {label}
      </Text>
    </Pressable>
  );
}

interface ChipsProps<Id extends string> {
  label: string;
  options: { id: Id; label: string }[];
  selected: readonly Id[];
  onToggle: (id: Id) => void;
  pick: 'one' | 'many';
  isLabelHidden?: boolean;
}

export function Chips<Id extends string>({
  label,
  options,
  selected,
  onToggle,
  pick,
  isLabelHidden,
}: ChipsProps<Id>) {
  return (
    <View role={pick === 'one' ? 'radiogroup' : 'group'} aria-label={label} className="gap-2">
      {!isLabelHidden && <Text className="type-small-strong text-ink">{label}</Text>}
      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => (
          <Chip
            key={option.id}
            label={option.label}
            role={pick === 'one' ? 'radio' : 'checkbox'}
            isSelected={selected.includes(option.id)}
            onPress={() => onToggle(option.id)}
          />
        ))}
      </View>
    </View>
  );
}
