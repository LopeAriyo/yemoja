import { TextInput, View } from 'react-native';

import { useColours } from '@/theme/ThemeProvider';

import { Glyph } from './Glyph';

interface SearchFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
}

export function SearchField({ label, value, onChangeText }: SearchFieldProps) {
  const colours = useColours();
  return (
    <View className="justify-center">
      <TextInput
        role="searchbox"
        aria-label={label}
        placeholder={label}
        placeholderTextColor={colours.placeholder}
        value={value}
        onChangeText={onChangeText}
        autoCorrect={false}
        maxLength={100}
        returnKeyType="search"
        clearButtonMode="while-editing"
        className="type-body h-14 rounded-full bg-field pl-14 pr-5 text-on-field"
      />
      <View className="absolute left-5" pointerEvents="none">
        <Glyph name="search" size={22} color={colours['on-field']} />
      </View>
    </View>
  );
}
