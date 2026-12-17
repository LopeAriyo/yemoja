/**
 * Every text style, by name. Tailwind turns each into a class, so `h2` is used
 * as `type-h2`. The name is how big it looks. How deep a heading is in the page
 * is up to `aria-level`.
 *
 * One font family per weight, because Android ignores a weight on custom fonts.
 */
const type = {
  display: { font: 'display', size: '4xl', lineHeight: '44px' },
  h1: { font: 'display', size: '2xl' },
  h2: { font: 'display', size: 'xl' },
  h3: { font: 'display', size: 'lg' },
  h4: { font: 'display', size: 'base' },
  button: { font: 'semibold', size: 'lg' },
  body: { font: 'sans', size: 'base' },
  'body-strong': { font: 'semibold', size: 'base' },
  small: { font: 'sans', size: 'sm' },
  'small-strong': { font: 'semibold', size: 'sm' },
  caption: { font: 'sans', size: 'xs' },
  'caption-strong': { font: 'semibold', size: 'xs' },
};

module.exports = { type };
