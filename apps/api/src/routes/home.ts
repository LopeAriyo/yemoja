import { CheckInInput, Home, SuggestionUpdate } from '@yemoja/contract';
import { and, eq } from 'drizzle-orm';

import { createRouter, done, Done, fail, route } from '../api';
import { getGroup, toPublicGroup } from '../content/options';
import * as table from '../db/schema';
import { addDays } from '../domain/dates';
import { getSuggestions, getVisibleSuggestions, SNOOZE_DAYS } from '../domain/suggestions';
import { insertEntry } from '../store';
import { checkEntry } from './journal';

export const home = createRouter();
const tag = 'Home';

function getGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Good morning';
  return hour >= 12 && hour < 18 ? 'Good afternoon' : 'Good evening';
}

route(
  home,
  'get',
  '/home',
  { tag, summary: 'Today at a glance', result: Home },
  async ({ db, session, getDossier }) => {
    const dossier = await getDossier();
    const { persona, today, hour, cycle, entries } = dossier;
    const states = await db
      .select()
      .from(table.suggestionStates)
      .where(eq(table.suggestionStates.sessionId, session.id));

    return {
      greeting: getGreeting(hour),
      name: persona.name,
      date: today,
      cycle,
      periodDay: dossier.periods.flatMap(({ days }) => days).find(({ date }) => date === today) ?? null,
      suggestions: getVisibleSuggestions(dossier, states).map(({ key, title, body, action }) => ({
        key,
        title,
        body,
        action,
      })),
      checkIn: {
        isDone: entries.some(({ date, journalId }) => date === today && journalId === 'general'),
        groups: ['mood', 'energy', 'pain'].map((id) => toPublicGroup(getGroup(id))),
      },
    };
  },
);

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
  '/suggestions/{id}',
  { tag, summary: 'Snooze, mute or dismiss a card', body: SuggestionUpdate, result: Done },
  async ({ db, session, id, body, getDossier }) => {
    const dossier = await getDossier();
    const card = getSuggestions(dossier).find(({ key }) => key === id) ?? fail(404, 'That card has gone.');
    if (body.state === 'muted' && card.patternKey) {
      await db
        .insert(table.patternMutes)
        .values({ sessionId: session.id, patternKey: card.patternKey })
        .onConflictDoNothing();
      return done;
    }
    const state = {
      key: body.state === 'muted' ? card.muteKey : card.key,
      state: body.state,
      until: body.state === 'snoozed' ? addDays(dossier.today, SNOOZE_DAYS) : null,
    };
    await db
      .insert(table.suggestionStates)
      .values({ sessionId: session.id, ...state })
      .onConflictDoUpdate({
        target: [table.suggestionStates.sessionId, table.suggestionStates.key],
        set: state,
      });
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
