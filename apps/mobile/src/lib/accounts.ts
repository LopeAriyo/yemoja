import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Persona, QuizAnswers } from '@yemoja/contract';

const STORAGE_KEY = 'yemoja-accounts';

/** An account signed up for on this device. The answers are what brings it back. */
export interface OwnAccount {
  persona: Persona;
  quiz: QuizAnswers;
}

/**
 * Kept on this device and nowhere else. There are no passwords, so the server
 * could not tell whose they were, and nobody should see anyone else's.
 */
export async function loadOwnAccounts(): Promise<OwnAccount[]> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  return stored ? (JSON.parse(stored) as OwnAccount[]) : [];
}

/** The same answers give the same account, so it is only listed once. */
export async function saveOwnAccount(account: OwnAccount) {
  const others = (await loadOwnAccounts()).filter(({ persona }) => persona.id !== account.persona.id);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([account, ...others]));
}
