import { Pressable, Text } from 'react-native';

interface TextButtonProps {
  label: string;
  onPress: () => void;
  /** Needed when the label alone would not say what it acts on. */
  hint?: string;
  isDanger?: boolean;
  /** Sits on white, which stays white in dark mode. */
  isOnField?: boolean;
}

export function TextButton({ label, hint, onPress, isDanger = false, isOnField = false }: TextButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={hint ?? label}
      onPress={onPress}
      className="min-h-11 justify-center active:opacity-60">
      <Text
        className={`type-small-strong underline ${isDanger ? 'text-error' : isOnField ? 'text-on-field' : 'text-ink'}`}>
        {label}
      </Text>
    </Pressable>
  );
}
