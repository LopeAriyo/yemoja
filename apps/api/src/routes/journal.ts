import { z } from '@hono/zod-openapi';
import {
  Entry,
  EntryFeedback,
  EntryInput,
  Journal,
  JournalUpdate,
  Moment,
  MomentCard,
  VoiceDraft,
  VoiceInput,
  VoiceScript,
} from '@yemoja/contract';
import { eq } from 'drizzle-orm';

import { createRouter, done, Done, fail, route } from '../api';
import { getTemplate, MOMENT_GROUPS, TEMPLATES, toPublicGroup } from '../content/options';
import { SCRIPTS } from '../content/scripts';
import * as table from '../db/schema';
import { parseTranscript } from '../domain/voice';
import { insertEntry, ownedBy } from '../store';

export const journal = createRouter();
const tag = 'Journal';

route(
  journal,
  'get',
  '/journals',
  { tag, summary: 'Every themed journal, on or off', result: z.array(Journal) },
  async ({ db, session, getDossier }) => {
    const { entries } = await getDossier();
    const rows = await db.select().from(table.journals).where(eq(table.journals.sessionId, session.id));
    // The last number logged is a kinder place to start than somebody else's average.
    const toGroup = (source: (typeof TEMPLATES)[number]['groups'][number]) => {
      const group = toPublicGroup(source);
      const last = group.measure && entries.find(({ measures }) => group.measure!.id in measures);
      return last && group.measure
        ? { ...group, measure: { ...group.measure, start: last.measures[group.measure.id]! } }
        : group;
    };
    return TEMPLATES.map(({ id, name, description, groups }) => {
      const row = rows.find(({ templateId }) => templateId === id);
      return {
        id,
        name,
        description,
        isActive: row?.isActive ?? false,
        hiddenOptions: row?.hiddenOptions ?? [],
        groups: groups.map(toGroup),
      };
    });
  },
);

route(
  journal,
  'patch',
  '/journals/{id}',
  { tag, summary: 'Add, archive or tailor a journal', body: JournalUpdate, result: Done },
  async ({ db, session, id, body }) => {
    if (Object.keys(body).length === 0) return done;
    if (!getTemplate(id)) fail(404, 'That journal doesn’t exist.');
    // A demo started before a journal was added has no row for it yet.
    await db
      .insert(table.journals)
      .values({ sessionId: session.id, templateId: id, isActive: false, hiddenOptions: [], ...body })
      .onConflictDoUpdate({ target: [table.journals.sessionId, table.journals.templateId], set: body });
    return done;
  },
);

const QUESTIONS: Record<Moment, string> = {
  morning: 'How do you feel this morning?',
  evening: 'How was your day?',
};

route(
  journal,
  'get',
  '/moments',
  { tag, summary: 'The morning and evening entries, and which are done', result: z.array(MomentCard) },
  async ({ db, session, getDossier }) => {
    const { entries, today } = await getDossier();
    const rows = await db.select().from(table.journals).where(eq(table.journals.sessionId, session.id));
    const active = TEMPLATES.find(({ id }) =>
      rows.some(({ templateId, isActive }) => templateId === id && isActive),
    );
    const getEntryId = (id: Moment) =>
      entries.find(({ date, moment }) => date === today && moment === id)?.id ?? null;

    return Moment.options.map((id) => ({
      id,
      question: QUESTIONS[id],
      journalId: active?.id ?? 'general',
      groupIds: MOMENT_GROUPS[id].map((group) => group.id),
      entryId: getEntryId(id),
    }));
  },
);

route(
  journal,
  'get',
  '/entries',
  { tag, summary: 'Past entries, newest first', result: z.array(Entry) },
  async ({ getDossier }) => (await getDossier()).entries,
);

route(
  journal,
  'get',
  '/entries/{id}',
  { tag, summary: 'One entry', result: Entry },
  async ({ id, getDossier }) =>
    (await getDossier()).entries.find((entry) => entry.id === id) ?? fail(404, 'That entry has gone.'),
);

export function checkEntry(
  { date, journalId, selections, measures, note, voice }: EntryInput,
  today: string,
) {
  if (date > today) fail(422, 'You can’t log a day that hasn’t happened yet.');
  const groups = getTemplate(journalId)?.groups ?? fail(422, 'That journal doesn’t exist.');
  if (selections.length === 0 && Object.keys(measures).length === 0 && !note && !voice)
    fail(422, 'Pick at least one option or add a note.');

  for (const group of groups) {
    const chosen = selections.filter(({ option }) => group.options.some(({ id }) => id === option));
    if (group.pick === 'one' && chosen.length > 1)
      fail(422, `Pick one option for ${group.label.toLowerCase()}.`);
    const exclusive = group.options.find(
      ({ id, isExclusive }) => isExclusive && chosen.some(({ option }) => option === id),
    );
    if (exclusive && chosen.length > 1)
      fail(422, `${exclusive.name} doesn’t fit with the other ${group.label.toLowerCase()} options.`);
  }
  for (const [id, value] of Object.entries(measures)) {
    const measure =
      groups.find((group) => group.measure?.id === id)?.measure ??
      fail(422, 'One of those numbers isn’t in this journal.');
    if (value < measure.min || value > measure.max)
      fail(422, `That should be between ${measure.min} and ${measure.max} ${measure.unit}.`);
  }
  const options = groups.flatMap((group) => group.options);
  if (new Set(selections.map(({ option }) => option)).size !== selections.length)
    fail(422, 'Each option can only be picked once.');
  for (const { option, details } of selections) {
    const source =
      options.find(({ id }) => id === option) ?? fail(422, 'One of those options isn’t in this journal.');
    for (const [detailId, choiceId] of Object.entries(details)) {
      const detail = source.details.find(({ id }) => id === detailId);
      if (!detail?.choices.some(({ id }) => id === choiceId))
        fail(422, `That detail doesn’t fit ${source.label}.`);
    }
  }
}

route(
  journal,
  'post',
  '/entries',
  {
    tag,
    summary: 'Save an entry, once it is confirmed',
    body: EntryInput,
    result: z.object({ id: z.string() }),
  },
  async ({ db, session, body, getDossier }) => {
    checkEntry(body, (await getDossier()).today);
    return { id: await db.transaction((tx) => insertEntry(tx, session.id, body)) };
  },
);

/** A null `voice` removes the voice note and leaves the rest of the entry. */
route(
  journal,
  'put',
  '/entries/{id}',
  { tag, summary: 'Change an entry, or remove its voice note', body: EntryInput, result: Done },
  async ({ db, session, id, body, getDossier }) => {
    const { entries, today } = await getDossier();
    const before = entries.find((entry) => entry.id === id) ?? fail(404, 'That entry has gone.');
    const { voice, ...entry } = body;
    // An entry that was only a voice note is allowed to end up empty.
    if (voice || !before.voice) checkEntry(body, today);
    else checkEntry({ ...body, voice: before.voice }, today);

    await db.transaction(async (tx) => {
      await tx
        .update(table.entries)
        .set(entry)
        .where(ownedBy(table.entries, session, id));
      await tx.delete(table.voiceNotes).where(eq(table.voiceNotes.entryId, id));
      if (voice) await tx.insert(table.voiceNotes).values({ ...voice, entryId: id });
    });
    return done;
  },
);

route(
  journal,
  'patch',
  '/entries/{id}',
  { tag, summary: 'Say whether writing it helped', body: EntryFeedback, result: Done },
  async ({ db, session, id, body }) => {
    const rows = await db
      .update(table.entries)
      .set(body)
      .where(ownedBy(table.entries, session, id))
      .returning();
    if (rows.length === 0) fail(404, 'That entry has gone.');
    return done;
  },
);

route(
  journal,
  'delete',
  '/entries/{id}',
  { tag, summary: 'Delete an entry', result: Done },
  async ({ db, session, id }) => {
    await db.delete(table.entries).where(ownedBy(table.entries, session, id));
    return done;
  },
);

route(
  journal,
  'get',
  '/voice/scripts',
  { tag, summary: 'The “Try saying” cards', result: z.array(VoiceScript) },
  async () => SCRIPTS,
);

route(
  journal,
  'post',
  '/voice/drafts',
  { tag, summary: 'Turn a transcript into a draft. Saves nothing.', body: VoiceInput, result: VoiceDraft },
  async ({ body }) => parseTranscript(body.transcript, body.journalId),
);
