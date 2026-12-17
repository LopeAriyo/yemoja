import { Pressable, Text } from 'react-native';

import { useColours } from '@/theme/ThemeProvider';

import { Icon, type IconName } from './Icon';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  size?: 'small' | 'large';
  /** For buttons that take you somewhere. */
  hasArrow?: boolean;
  icon?: IconName;
  /** Read out in place of the label, when the label is too short to stand alone. */
  hint?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  size = 'large',
  hasArrow = false,
  icon,
  hint,
}: ButtonProps) {
  const colours = useColours();
  const isFilled = variant === 'primary' && !disabled;

  return (
    // One box holds the colour and the label, so the colour always fits the text.
    <Pressable
      role="button"
      disabled={disabled}
      aria-disabled={disabled}
      aria-label={hint ?? label}
      onPress={onPress}
      className={`max-w-full flex-row items-center justify-center gap-2 rounded-full active:opacity-80 ${size === 'large' ? 'min-h-14 min-w-[200px] px-8 py-3' : 'min-h-12 px-5 py-2'} ${isFilled ? 'bg-primary' : 'bg-chip'}`}>
      {icon && <Icon name={icon} size={18} color={isFilled ? colours['on-primary'] : colours.ink} />}
      <Text
        className={`shrink text-center ${size === 'large' ? 'type-button' : 'type-body-strong'} ${isFilled ? 'text-on-primary' : disabled ? 'text-muted' : 'text-ink'}`}>
        {label}
      </Text>
      {hasArrow && <Icon name="arrow" size={20} color={isFilled ? colours['on-primary'] : colours.ink} />}
    </Pressable>
  );
}
