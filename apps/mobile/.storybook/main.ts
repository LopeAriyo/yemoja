import type { StorybookConfig } from '@storybook/react-native-web-vite';
import { fileURLToPath } from 'node:url';
import tailwindcss from 'tailwindcss';

import tailwindConfig from '../tailwind.config.js';

/** Tailwind's config has to `require` these two, so they are the only CommonJS files in src. */
const readTheme = {
  name: 'read-theme',
  enforce: 'pre' as const,
  transform: (code: string, id: string) =>
    /\/theme\/(palette|type)\.js$/.test(id) ? code.replace('module.exports =', 'export') : undefined,
};

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

const config: StorybookConfig = {
  stories: ['../design-system/**/*.mdx', '../design-system/**/*.stories.tsx', '../src/**/*.stories.tsx'],
  staticDirs: [{ from: '../assets/images', to: '/images' }],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  // From the smallest parts to whole screens, as atomic design has it.
  storySorts: [
    {
      order: [
        'Start here',
        'Atoms',
        ['Tokens', ['Colours', 'Typography', 'Spacing and shape'], 'Logos', 'Icons', 'Illustrations'],
        'Molecules',
        'Organisms',
        ['Navigation'],
        'Templates',
      ],
    },
  ],
  framework: {
    name: '@storybook/react-native-web-vite',
    options: {
      modulesToTranspile: ['nativewind', 'react-native-css-interop'],
      pluginReactOptions: {
        jsxImportSource: 'nativewind',
        babel: { plugins: ['react-native-worklets/plugin'] },
      },
    },
  },
  viteFinal: (vite) => ({
    ...vite,
    plugins: [...(vite.plugins ?? []), readTheme],
    // Set here and not in a config file, which Metro would pick up as well.
    css: {
      postcss: {
        plugins: [tailwindcss({ ...tailwindConfig, content: ['./{src,design-system}/**/*.{ts,tsx}'] })],
      },
    },
    resolve: {
      ...vite.resolve,
      alias: {
        ...vite.resolve?.alias,
        '@react-native/assets-registry/registry': 'react-native-web/dist/modules/AssetRegistry',
        '@': here('../src'),
        // Screens can be shown without an app around them. Nothing is navigated to.
        'expo-router': here('./router.ts'),
      },
    },
  }),
};

export default config;
