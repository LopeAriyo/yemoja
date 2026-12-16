import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Stack } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import AccountScreen from '@/app/(app)/account';
import WelcomeScreen from '@/app/index';
import SignInScreen from '@/app/sign-in';

import { AMARA, createSession, mockServer } from './server';

jest.mock('@expo-google-fonts/montserrat', () => ({ useFonts: () => [true, null] }));

const ROUTES = {
  _layout: RootLayout,
  index: WelcomeScreen,
  'sign-in': SignInScreen,
  '(app)/_layout': () => <Stack />,
  '(app)/home': () => <Text>Home screen</Text>,
  '(app)/account': AccountScreen,
};
const REPLIES = {
  'GET /personas': [AMARA],
  'POST /sessions': createSession,
  'DELETE /session': { ok: true },
};
const open = async (url: string) => {
  await renderRouter(ROUTES, { initialUrl: url });
};
const press = async (name: string | RegExp, role = 'button') =>
  fireEvent.press(await screen.findByRole(role as 'button', { name }));

beforeEach(() => AsyncStorage.clear());

it('signs in as someone on the list', async () => {
  const calls = mockServer(REPLIES);
  await open('/');
  await press('Sign In');
  await press(/^Continue as Amara/);
  await screen.findByText('Home screen');
  expect(calls.find(({ path }) => path === '/sessions')!.body).toEqual({ personaId: 'amara' });
});
