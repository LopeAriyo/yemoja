import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import NotFoundScreen from '@/app/+not-found';
import * as rootLayout from '@/app/_layout';

import { mockServer } from './server';

jest.mock('@expo-google-fonts/montserrat', () => ({ useFonts: () => [true, null] }));

const Welcome = () => <Text>Welcome screen</Text>;

beforeEach(async () => {
  await AsyncStorage.clear();
  mockServer({});
});

it('shows a way back from an address that does not exist', async () => {
  await renderRouter(
    { _layout: rootLayout, index: Welcome, '+not-found': NotFoundScreen },
    { initialUrl: '/nowhere' },
  );
  expect(await screen.findByText('I can’t find that page')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Go to the start' }));
  expect(await screen.findByText('Welcome screen')).toBeOnTheScreen();
});

it('offers another try when a screen breaks, and recovers', async () => {
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  let isBroken = true;
  const Fragile = () => {
    if (isBroken) throw new Error('Broken on purpose');
    return <Text>All better</Text>;
  };
  await renderRouter({ _layout: rootLayout, index: Fragile });
  expect(await screen.findByText('Something went wrong')).toBeOnTheScreen();
  expect(screen.queryByText(/Broken on purpose/)).toBeNull();
  isBroken = false;
  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('All better')).toBeOnTheScreen();
  consoleError.mockRestore();
});
