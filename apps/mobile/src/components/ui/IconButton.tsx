import { Pressable } from 'react-native';

import { Icon, type IconName } from './Icon';

interface IconButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** Puts it in a circle, for when it stands alone. */
  isFilled?: boolean;
  /** For when two share one side of the header, so the title still fits. */
  isNarrow?: boolean;
  disabled?: boolean;
}

export function IconButton({
  icon,
  label,
  onPress,
  isFilled = false,
  isNarrow = false,
  disabled = false,
}: IconButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      className={`h-12 items-center justify-center rounded-full active:opacity-60 ${isNarrow ? 'w-10' : 'w-12'} ${isFilled ? 'bg-chip' : ''} ${disabled ? 'opacity-40' : ''}`}>
      <Icon name={icon} />
    </Pressable>
  );
}
