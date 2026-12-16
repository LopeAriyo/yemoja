import '../src/global.css';

import {
  Montserrat_400Regular,
  Montserrat_600SemiBold,
  Montserrat_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/montserrat';
import type { Preview } from '@storybook/react-native-web-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { ThemeProvider, useAppearance, type Appearance } from '../src/theme/ThemeProvider';

const queries = new QueryClient({ defaultOptions: { queries: { enabled: false } } });
const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

interface StageProps {
  appearance: Appearance;
  /** For pages that show a whole set or a wide screen. */
  isWide: boolean;
  children: ReactNode;
}

/** Follows the switch in the toolbar, through the same setting the app uses. */
function Stage({ appearance, isWide, children }: StageProps) {
  const { appearance: current, setAppearance } = useAppearance();
  useEffect(() => {
    if (current !== appearance) setAppearance(appearance);
  }, [appearance, current, setAppearance]);
  return <View style={{ padding: 24, maxWidth: isWide ? undefined : 440 }}>{children}</View>;
}

const preview: Preview = {
  tags: ['autodocs'],
  globalTypes: {
    appearance: {
      description: 'Light or dark',
      toolbar: {
        title: 'Appearance',
        icon: 'contrast',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { appearance: 'light' },
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
  },
  decorators: [
    (Story, { globals, parameters }) => {
      const [hasFonts] = useFonts({ Montserrat_400Regular, Montserrat_600SemiBold, Montserrat_800ExtraBold });
      if (!hasFonts) return <></>;
      return (
        <QueryClientProvider client={queries}>
          <SafeAreaInsetsContext value={NO_INSETS}>
            <ThemeProvider>
              <Stage appearance={globals.appearance as Appearance} isWide={parameters.isWide === true}>
                <Story />
              </Stage>
            </ThemeProvider>
          </SafeAreaInsetsContext>
        </QueryClientProvider>
      );
    },
  ],
};

export default preview;
