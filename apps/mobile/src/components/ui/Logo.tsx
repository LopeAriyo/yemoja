import { Text } from 'react-native';

import { useColours } from '@/theme/ThemeProvider';

interface LogoProps {
  /** How big the letters are. The space around them grows to match. */
  size: number;
  color?: string;
}

interface LettersProps extends LogoProps {
  text: string;
  isHeading?: boolean;
}

/** Drawn and not read, so it stays one size however large someone's text is. */
function Letters({ text, size, color, isHeading = false }: LettersProps) {
  const colours = useColours();
  return (
    <Text
      role={isHeading ? 'heading' : undefined}
      aria-hidden={!isHeading}
      allowFontScaling={false}
      className="font-display"
      style={{ fontSize: size, lineHeight: Math.round(size * 1.22), color: color ?? colours.ink }}>
      {text}
    </Text>
  );
}

/** The short form, for the app icon and wherever the name is already there. */
export const Mark = (props: LogoProps) => <Letters text="y." {...props} />;

export const Wordmark = (props: LogoProps) => <Letters isHeading text="yemoja." {...props} />;
