import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { FlowTracker } from '@/components/calendar/FlowTracker';
import { ThemeProvider } from '@/theme/ThemeProvider';

import { mockServer } from './server';

const DATE = '2026-12-16';
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { gcTime: 0 } } })}>
    <ThemeProvider>{children}</ThemeProvider>
  </QueryClientProvider>
);
const radio = (name: string) => screen.getByRole('radio', { name });

describe('CAL-1: logging flow', () => {
  test('saves with one tap, and clears with a second', async () => {
    const calls = mockServer({
      'POST /period-days': { ok: true },
      [`DELETE /period-days/${DATE}`]: { ok: true },
    });
    await render(<FlowTracker date={DATE} logged={null} />, { wrapper });
    await fireEvent.press(radio('Heavy'));
    expect(radio('Heavy')).toBeChecked();
    await waitFor(() => expect(calls[0]?.body).toMatchObject({ date: DATE, flow: 'heavy' }));
    await fireEvent.press(radio('Heavy'));
    expect(radio('Heavy')).not.toBeChecked();
    await waitFor(() => expect(calls[1]?.method).toBe('DELETE'));
  });

  test('puts it back and says so when saving fails', async () => {
    mockServer({});
    await render(<FlowTracker date={DATE} logged={null} />, { wrapper });
    await fireEvent.press(radio('Light'));
    expect(await screen.findByRole('alert')).toBeOnTheScreen();
    expect(radio('Light')).not.toBeChecked();
  });
});
