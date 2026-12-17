import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 8787;

/** In development the API runs on the same computer as Expo does. */
function getBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  const host =
    Platform.OS === 'web' ? globalThis.location?.hostname : Constants.expoConfig?.hostUri?.split(':')[0];
  return `http://${host ?? 'localhost'}:${API_PORT}`;
}

export const API_URL = getBaseUrl();

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

let token: string | null = null;
export const setToken = (next: string | null) => {
  token = next;
};
export const getAuthHeaders = (): Record<string, string> =>
  token ? { Authorization: `Bearer ${token}` } : {};

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export async function request<Result>(method: Method, path: string, body?: unknown): Promise<Result> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
        'X-Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError('I can’t reach the server. Check your connection and try again.', 0);
  }
  if (!response.ok) {
    const { error } = (await response.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(error ?? 'Something went wrong. Try again in a moment.', response.status);
  }
  return response.json() as Promise<Result>;
}
