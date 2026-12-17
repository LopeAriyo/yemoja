/**
 * The one source of colour. Light mode is the dark blue from the 2020 app on
 * its light blue, and dark mode swaps the two. Tailwind reads the names
 * (tailwind.config.js) and ThemeProvider fills in the values. SVG reads them
 * through useColours, because it cannot take a class.
 */
/**
 * The same in both modes, because they carry meaning. The moods are Yemoja's
 * own, taken from the sea: sun, sea glass, pearl, urchin, jellyfish, deep tide,
 * starfish, shell, buoy, lagoon, driftweed, kelp and pebble.
 */
const shared = {
  'mood-great': '#ffcb4d',
  'mood-good': '#7addbb',
  'mood-okay': '#fff1d0',
  'mood-irritable': '#e27ab0',
  'mood-anxious': '#ae9bf5',
  'mood-sad': '#6c92e0',
  'mood-angry': '#f2805f',
  'mood-sensitive': '#f7bcd0',
  'mood-excited': '#ffa94a',
  'mood-confident': '#58c8dd',
  'mood-insecure': '#8fb3ad',
  'mood-grateful': '#bfdc72',
  'mood-indifferent': '#b9c6d3',
  // The faces on the moods.
  features: '#233750',
  accent: '#6db0e2',
};

const light = {
  ...shared,
  'flow-light': '#ff9a92',
  'flow-medium': '#d63030',
  'flow-heavy': '#a00f1e',
  'flow-super': '#5f0812',
  predicted: '#b32430',
  page: '#c5d6ed',
  surface: '#e6ebf5',
  // Anything pressed into a surface, such as the track behind a bar.
  inset: '#c5d6ed',
  primary: '#28415a',
  'on-primary': '#ffffff',
  // Quieter than primary, and still clear on both page and surface.
  chip: '#a9c1e0',
  ink: '#233750',
  muted: '#3f5873',
  field: '#ffffff',
  'on-field': '#3d3d3d',
  placeholder: '#6b6b6b',
  error: '#a3271f',
  period: '#c93636',
  symptom: '#9a6700',
  task: '#1f6fa8',
  change: '#8a3fb0',
  'chart-low': '#5585b5',
  'chart-high': '#28415a',
  'chart-third': '#86bbe6',
};

const dark = {
  ...shared,
  // Lighter than in light mode, so the darkest still shows against the page.
  'flow-light': '#ffb8b2',
  'flow-medium': '#f25555',
  'flow-heavy': '#dd3040',
  'flow-super': '#b8173a',
  predicted: '#ffb8b2',
  page: '#233750',
  surface: '#2f4b68',
  inset: '#233750',
  primary: '#c5d6ed',
  'on-primary': '#233750',
  chip: '#525f71',
  ink: '#ffffff',
  muted: '#c5d6ed',
  field: '#ffffff',
  'on-field': '#3d3d3d',
  placeholder: '#6b6b6b',
  error: '#ffb3a7',
  period: '#ff7b7b',
  symptom: '#f2c94c',
  task: '#56b4e9',
  change: '#d79bee',
  'chart-low': '#4d93c4',
  'chart-high': '#45f0e0',
  'chart-third': '#c5d6ed',
};

const themes = { light, dark };

module.exports = { themes };
