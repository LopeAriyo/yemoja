import Svg, { Path } from 'react-native-svg';

import { useColours } from '@/theme/ThemeProvider';

import { GLYPHS, type GlyphName } from './glyphs';

interface GlyphProps {
  name: GlyphName;
  size?: number;
  color?: string;
}

/** Decorative. Whatever holds it carries the label. */
export function Glyph({ name, size = 24, color }: GlyphProps) {
  const colours = useColours();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d={GLYPHS[name]} fill={color ?? colours.ink} fillRule="evenodd" />
    </Svg>
  );
}
