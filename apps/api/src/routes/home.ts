import { CheckInInput } from '@yemoja/contract';

import { createRouter, done, Done, route } from '../api';
import { insertEntry } from '../store';
import { checkEntry } from './journal';

export const home = createRouter();
const tag = 'Home';

route(
  home,
  'post',
  '/check-ins',
  { tag, summary: 'Save today’s check-in to the General journal', body: CheckInInput, result: Done },
  async ({ db, session, body, getDossier }) => {
    const { today } = await getDossier();
    const selections = [body.mood, body.energy, body.pain].flatMap((option) =>
      option ? [{ option, details: {} }] : [],
    );
    const entry = {
      date: today,
      journalId: 'general',
      selections,
      measures: {},
      moment: null,
      note: body.note,
      voice: null,
    };
    checkEntry(entry, today);
    await db.transaction((tx) => insertEntry(tx, session.id, entry));
    return done;
  },
);
