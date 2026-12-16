import { Stack } from 'expo-router';

import { useColours } from '@/theme/ThemeProvider';

export const unstable_settings = { anchor: '(tabs)' };

const MODALS = ['account'];

export default function AppLayout() {
  const colours = useColours();

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colours.page } }}>
      <Stack.Screen name="(tabs)" />
      {MODALS.map((name) => (
        <Stack.Screen key={name} name={name} options={{ presentation: 'fullScreenModal' }} />
      ))}
    </Stack>
  );
}
