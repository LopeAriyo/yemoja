import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Stack } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import AccountScreen from '@/app/(app)/account';
import WelcomeScreen from '@/app/index';
import SignInScreen from '@/app/sign-in';
import SignUpScreen from '@/app/sign-up';

import { AMARA, createSession, mockServer, QUIZ } from './server';

jest.mock('@expo-google-fonts/montserrat', () => ({ useFonts: () => [true, null] }));

const ROUTES = {
  _layout: RootLayout,
  index: WelcomeScreen,
  'sign-in': SignInScreen,
  'sign-up': SignUpScreen,
  '(app)/_layout': () => <Stack />,
  '(app)/home': () => <Text>Home screen</Text>,
  '(app)/account': AccountScreen,
};
const REPLIES = {
  'GET /personas': [AMARA],
  'GET /quiz': QUIZ,
  'POST /sessions': createSession,
  'DELETE /session': { ok: true },
};
const open = async (url: string) => {
  await renderRouter(ROUTES, { initialUrl: url });
};
const press = async (name: string | RegExp, role = 'button') =>
  fireEvent.press(await screen.findByRole(role as 'button', { name }));

/** Answers all three questions, as someone would. */
async function answerAs(name: string) {
  await fireEvent.changeText(await screen.findByLabelText('Your name'), name);
  await press('Next');
  await press('They move around', 'radio');
  await press('Heavy', 'radio');
  await press('Next');
  await press('Acne', 'checkbox');
  await press('Create account');
}
async function signUpAs(name: string) {
  await answerAs(name);
  await press('I understand');
  await screen.findByText('Home screen');
}

beforeEach(() => AsyncStorage.clear());

it('signs up with a quiz and lands on Home', async () => {
  const calls = mockServer(REPLIES);
  await open('/');
  await press('Sign Up');
  await signUpAs('Ada');
  expect(calls.find(({ path }) => path === '/sessions')!.body).toEqual({
    quiz: { name: 'Ada', age: 28, rhythm: 'shifting', flow: 'heavy', signs: ['acne'] },
  });
});

it('asks for an answer before moving on, and keeps answers when going back', async () => {
  mockServer(REPLIES);
  await open('/sign-up');
  expect(await screen.findByRole('button', { name: 'Next' })).toBeDisabled();
  await fireEvent.changeText(screen.getByLabelText('Your name'), 'Ada');
  await press('Next');
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  await press('Back');
  expect(screen.getByLabelText('Your name')).toHaveDisplayValue('Ada');
});

it('says it is a demo before anything is sent', async () => {
  const calls = mockServer(REPLIES);
  await open('/sign-up');
  await answerAs('Ada');
  expect(await screen.findByText('This is a demo')).toBeOnTheScreen();
  expect(screen.getByText(/speak to a doctor/)).toBeOnTheScreen();
  expect(calls.some(({ path }) => path === '/sessions')).toBe(false);
});

it('signs in as someone on the list', async () => {
  const calls = mockServer(REPLIES);
  await open('/');
  await press('Sign In');
  await press(/^Continue as Amara/);
  await screen.findByText('Home screen');
  expect(calls.find(({ path }) => path === '/sessions')!.body).toEqual({ personaId: 'amara' });
});

it('lists your own account, after signing out', async () => {
  const calls = mockServer(REPLIES);
  await open('/sign-up');
  await signUpAs('Ada');
  await screen.unmount();

  await open('/account');
  await press('Sign Out');
  await press('Sign In');
  await press(/^Continue as Ada/);
  await waitFor(() => expect(calls.filter(({ path }) => path === '/sessions')).toHaveLength(2));
  expect(calls.filter(({ path }) => path === '/sessions')[1]!.body).toMatchObject({ quiz: { name: 'Ada' } });
});

it('offers nothing on the account screen but signing out', async () => {
  mockServer(REPLIES);
  await open('/sign-up');
  await signUpAs('Ada');
  await screen.unmount();
  await open('/account');
  const names = (await screen.findAllByRole('button')).map(({ props }) => props.accessibilityLabel);
  expect(names.sort()).toEqual(['Close', 'Sign Out']);
});
