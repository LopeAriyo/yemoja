import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { vars } from 'nativewind';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { useColorScheme, View } from 'react-native';

import { themes } from './palette';

/** Device means light or dark, whichever the phone or computer is using. */
export type Appearance = 'light' | 'dark' | 'device';

const STORAGE_KEY = 'yemoja-appearance';
const isAppearance = (value: string | null): value is Appearance =>
  value === 'light' || value === 'dark' || value === 'device';

const toVars = (theme: Record<string, string>) =>
  vars(Object.fromEntries(Object.entries(theme).map(([name, value]) => [`--${name}`, value])));
const VARS = { light: toVars(themes.light), dark: toVars(themes.dark) };

interface ThemeContextValue {
  mode: keyof typeof themes;
  appearance: Appearance;
  setAppearance: (appearance: Appearance) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useAppearance() {
  const value = use(ThemeContext);
  if (!value) throw new Error('useAppearance needs a ThemeProvider above it');
  return value;
}

/** For whatever cannot take a class, such as SVG and the navigators. */
export const useColours = () => themes[useAppearance().mode];

/** Follows the device until someone picks a mode in Settings. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const device = useColorScheme() === 'dark' ? 'dark' : 'light';
  /** Null until storage has been read, so the app never opens in the wrong mode. */
  const [appearance, setAppearance] = useState<Appearance | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => setAppearance(isAppearance(stored) ? stored : 'device'))
      .catch((error: unknown) => {
        console.error('Could not read the saved appearance', error);
        setAppearance('device');
      });
  }, []);

  if (!appearance) return null;
  const mode = appearance === 'device' ? device : appearance;

  const choose = (next: Appearance) => {
    setAppearance(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch((error: unknown) =>
      console.error('Could not save the appearance', error),
    );
  };

  return (
    <ThemeContext value={{ mode, appearance, setAppearance: choose }}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <View className="flex-1 bg-page" style={VARS[mode]}>
        {children}
      </View>
    </ThemeContext>
  );
}
