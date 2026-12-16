import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { useColours } from '@/theme/ThemeProvider';

interface TextFieldProps extends Pick<
  TextInputProps,
  'value' | 'onChangeText' | 'placeholder' | 'maxLength'
> {
  label: string;
  isLong?: boolean;
}

export function TextField({
  label,
  isLong = false,
  maxLength = isLong ? 1000 : 120,
  ...props
}: TextFieldProps) {
  const colours = useColours();

  return (
    <View className="gap-2">
      <Text className="type-small-strong text-ink">{label}</Text>
      <TextInput
        aria-label={label}
        multiline={isLong}
        maxLength={maxLength}
        placeholderTextColor={colours.placeholder}
        className={`type-body bg-field px-4 text-on-field ${isLong ? 'min-h-24 rounded-2xl py-3' : 'h-14 rounded-full px-5'}`}
        style={isLong && { textAlignVertical: 'top' }}
        {...props}
      />
    </View>
  );
}
