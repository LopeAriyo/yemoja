import '@/global.css';

import {
  Montserrat_400Regular,
  Montserrat_600SemiBold,
  Montserrat_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/montserrat';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { MessageScreen } from '@/components/ui/MessageScreen';
import { SessionProvider, useSession } from '@/lib/session';
import { ThemeProvider, useColours } from '@/theme/ThemeProvider';

void SplashScreen.preventAutoHideAsync();

function Navigator() {
  const colours = useColours();
  const { session } = useSession();
  const [fontsLoaded, fontError] = useFonts({
    Montserrat_400Regular,
    Montserrat_600SemiBold,
    Montserrat_800ExtraBold,
  });
  // Let the system font stand in if Montserrat fails, rather than hold the app.
  const isReady = session !== undefined && (fontsLoaded || fontError !== null);

  useEffect(() => {
    if (isReady) SplashScreen.hide();
  }, [isReady]);

  if (!isReady) return null;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colours.page } }}>
      <Stack.Screen name="index" options={{ title: 'Yemoja' }} />
      <Stack.Screen name="sign-in" options={{ title: 'Sign in' }} />
      <Stack.Screen name="sign-up" options={{ title: 'Sign up' }} />
      <Stack.Screen name="+not-found" options={{ title: 'Not found' }} />
      <Stack.Protected guard={session !== null}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}

/** Expo Router shows this in place of the app when a screen throws. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error('A screen could not be shown', error);
    // A crash on opening would otherwise sit behind the splash screen.
    SplashScreen.hide();
  }, [error]);

  return (
    <ThemeProvider>
      <MessageScreen
        title="Something went wrong"
        body="That’s on me, not you. Anything you saved is still there."
        action="Try again"
        onPress={() => void retry()}
      />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SessionProvider>
        <ThemeProvider>
          <Navigator />
        </ThemeProvider>
      </SessionProvider>
    </GestureHandlerRootView>
  );
}
