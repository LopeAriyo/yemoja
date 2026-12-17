const plugin = require('tailwindcss/plugin');

const { themes } = require('./src/theme/palette');
const { type } = require('./src/theme/type');

const colors = Object.fromEntries(Object.keys(themes.light).map((name) => [name, `var(--${name})`]));

/** Components and not utilities, so a one-off such as `leading-6` still wins. */
const typeStyles = plugin(({ addComponents, config }) => {
  addComponents(
    Object.entries(type).map(([name, { font, size, lineHeight }]) => {
      const [fontSize, defaults] = config(`theme.fontSize.${size}`);
      return {
        [`.type-${name}`]: {
          fontFamily: config(`theme.fontFamily.${font}`)[0],
          fontSize,
          lineHeight: lineHeight ?? defaults.lineHeight,
        },
      };
    }),
  );
});

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  // ThemeProvider switches the colours. Under the default, 'media', NativeWind throws on web
  // as soon as anything, such as a browser extension, adds a tag to <head>.
  darkMode: 'class',
  plugins: [typeStyles],
  theme: {
    extend: {
      colors,
      // One family per weight: Android ignores fontWeight on custom fonts.
      fontFamily: {
        sans: ['Montserrat_400Regular'],
        semibold: ['Montserrat_600SemiBold'],
        display: ['Montserrat_800ExtraBold'],
      },
    },
  },
};
