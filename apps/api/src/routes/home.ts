import { CheckInInput } from '@yemoja/contract';
import { and, eq } from 'drizzle-orm';

import { createRouter, done, Done, route } from '../api';
import * as table from '../db/schema';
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

route(
  home,
  'post',
  '/patterns/{id}/mute',
  { tag: 'Insights', summary: 'Mute a pattern', result: Done },
  async ({ db, session, id }) => {
    await db
      .insert(table.patternMutes)
      .values({ sessionId: session.id, patternKey: id })
      .onConflictDoNothing();
    return done;
  },
);

route(
  home,
  'delete',
  '/patterns/{id}/mute',
  { tag: 'Insights', summary: 'Unmute a pattern', result: Done },
  async ({ db, session, id }) => {
    await db
      .delete(table.patternMutes)
      .where(and(eq(table.patternMutes.sessionId, session.id), eq(table.patternMutes.patternKey, id)));
    return done;
  },
);
