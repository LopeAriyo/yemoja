import { Stack } from 'expo-router';

import { useColours } from '@/theme/ThemeProvider';

export const unstable_settings = { anchor: '(tabs)' };

const MODALS = [
  'account',
  'check-in',
  'entry',
  'finish',
  'journals',
  'marker',
  'period',
  'report',
  'settings',
  'task',
  'voice',
];

export default function AppLayout() {
  const colours = useColours();

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colours.page } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="conversation/[id]" options={{ title: 'Chat' }} />
      {/* Draws its own slide and backdrop, so what is behind stays in view. */}
      <Stack.Screen
        name="day"
        options={{
          presentation: 'transparentModal',
          animation: 'none',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      {MODALS.map((name) => (
        <Stack.Screen key={name} name={name} options={{ presentation: 'fullScreenModal' }} />
      ))}
    </Stack>
  );
}
