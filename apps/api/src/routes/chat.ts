import { z } from '@hono/zod-openapi';
import {
  Conversation,
  ConversationInput,
  ConversationSummary,
  MessageInput,
  ReviewInput,
  type Card,
} from '@yemoja/contract';
import { desc, eq, max } from 'drizzle-orm';

import { createRouter, done, Done, fail, route, type Request } from '../api';
import type { Database } from '../db/client';
import * as table from '../db/schema';
import { greet, reply, startFlow, type Turn } from '../domain/chat';
import { getSuggestions } from '../domain/suggestions';
import { ownedBy, type SessionRow } from '../store';

export const chat = createRouter();
const tag = 'Chat';

async function getConversation(db: Database, session: SessionRow, id: string): Promise<Conversation> {
  const [row] = await db
    .select()
    .from(table.conversations)
    .where(ownedBy(table.conversations, session, id));
  if (!row) fail(404, 'That conversation has gone.');
  const messages = await db
    .select()
    .from(table.messages)
    .where(eq(table.messages.conversationId, id))
    .orderBy(table.messages.position);
  return {
    id,
    title: row.title,
    chips: row.state.chips,
    review: row.state.review,
    messages: messages.map(({ id: messageId, from, text, card }) => ({ id: messageId, from, text, card })),
  };
}

async function saveTurn(db: Database, id: string, turn: Turn, said: string | null, now: Date) {
  await db.transaction(async (tx) => {
    const [last] = await tx
      .select({ position: max(table.messages.position) })
      .from(table.messages)
      .where(eq(table.messages.conversationId, id));
    const start = (last?.position ?? -1) + 1;
    const lines = [
      ...(said === null ? [] : [{ from: 'user' as const, text: said, card: null as Card | null }]),
      ...turn.say.map(({ text, card }) => ({ from: 'yemoja' as const, text, card: card ?? null })),
    ];
    if (lines.length) {
      await tx
        .insert(table.messages)
        .values(lines.map((line, index) => ({ ...line, conversationId: id, position: start + index })));
    }
    await tx
      .update(table.conversations)
      .set({ state: turn.state, updatedAt: now, ...(turn.title && { title: turn.title }) })
      .where(eq(table.conversations.id, id));
  });
}

route(
  chat,
  'get',
  '/conversations',
  { tag, summary: 'Conversation history', result: z.array(ConversationSummary) },
  async ({ db, session }) => {
    const rows = await db
      .select()
      .from(table.conversations)
      .where(eq(table.conversations.sessionId, session.id))
      .orderBy(desc(table.conversations.updatedAt));
    const messages = await db
      .select({
        conversationId: table.messages.conversationId,
        text: table.messages.text,
        position: table.messages.position,
      })
      .from(table.messages)
      .innerJoin(table.conversations, eq(table.conversations.id, table.messages.conversationId))
      .where(eq(table.conversations.sessionId, session.id))
      .orderBy(desc(table.messages.position));
    return rows.map(({ id, title, date }) => ({
      id,
      title,
      date,
      preview: messages.find(({ conversationId }) => conversationId === id)?.text ?? '',
    }));
  },
);

route(
  chat,
  'post',
  '/conversations',
  {
    tag,
    summary: 'Start a conversation, from the tab, a Home card or a task',
    body: ConversationInput,
    result: Conversation,
  },
  async ({ db, session, body, now, getDossier }) => {
    const dossier = await getDossier();
    let turn = greet(dossier);
    if (body.suggestionKey) {
      const card =
        getSuggestions(dossier).find(({ key }) => key === body.suggestionKey) ??
        fail(404, 'That card has gone.');
      turn = startFlow(card.start, dossier);
    } else if (body.taskId) {
      const task = dossier.tasks.find(({ id }) => id === body.taskId) ?? fail(404, 'That task has gone.');
      turn = startFlow(
        { flow: task.type === 'cervical_screening' ? 'smear' : 'prep', data: { taskId: task.id } },
        dossier,
      );
    } else if (body.text) {
      turn = reply({ text: body.text }, turn.state, dossier);
    }

    const [row] = await db
      .insert(table.conversations)
      .values({
        sessionId: session.id,
        title: body.text?.slice(0, 60) ?? 'New chat',
        date: dossier.today,
        state: turn.state,
      })
      .returning();
    await saveTurn(db, row!.id, turn, body.text ?? null, now);
    return getConversation(db, session, row!.id);
  },
);

route(
  chat,
  'get',
  '/conversations/{id}',
  { tag, summary: 'One conversation', result: Conversation },
  async ({ db, session, id }) => getConversation(db, session, id),
);

async function getState({ db, session, id }: Pick<Request<unknown>, 'db' | 'session' | 'id'>) {
  const [row] = await db
    .select()
    .from(table.conversations)
    .where(ownedBy(table.conversations, session, id));
  return row?.state ?? fail(404, 'That conversation has gone.');
}

route(
  chat,
  'post',
  '/conversations/{id}/messages',
  { tag, summary: 'Send a message or tap a reply', body: MessageInput, result: Conversation },
  async (request) => {
    const { db, session, id, body, now, getDossier } = request;
    const state = await getState(request);
    const said =
      'text' in body
        ? body.text
        : (state.chips.find((chip) => chip.id === body.chip)?.label ??
          fail(422, 'That reply isn’t on offer any more.'));
    await saveTurn(db, id, reply(body, state, await getDossier()), said, now);
    return getConversation(db, session, id);
  },
);

route(
  chat,
  'post',
  '/conversations/{id}/review',
  {
    tag,
    summary: 'Confirm the review. This is the only step that saves to Calendar.',
    body: ReviewInput,
    result: Conversation,
  },
  async (request) => {
    const { db, session, id, body, now, getDossier } = request;
    const state = await getState(request);
    const offered = state.review ?? fail(422, 'There’s nothing to confirm here.');
    const items = body.items.filter(
      (item) => item.isIncluded && offered.items.some((other) => other.id === item.id),
    );
    const { tasks } = await getDossier();
    const cards: Card[] = [];

    await db.transaction(async (tx) => {
      for (const { title, dueDate, notes, status, ...item } of items) {
        // The type stays as offered. Everything else is hers to change.
        const type = offered.items.find((other) => other.id === item.id)!.type;
        const values = { type, title, dueDate, notes, status, conversationId: id };
        // Booking a smear updates the task that prompted it, so it is not doubled.
        const existing = state.flow === 'smear' && tasks.find((task) => task.id === state.data.taskId);
        const [row] = existing
          ? await tx
              .update(table.tasks)
              .set(values)
              .where(ownedBy(table.tasks, session, existing.id))
              .returning()
          : await tx
              .insert(table.tasks)
              .values({ ...values, sessionId: session.id, recurrence: 'none' })
              .returning();
        cards.push({ kind: 'task', title, taskId: row!.id, date: dueDate });
      }
      if (state.flow === 'prep' && items.length > 0) {
        const [row] = await tx
          .insert(table.reports)
          .values({
            sessionId: session.id,
            from: state.data.from!,
            to: state.data.to!,
            sections: ['periods', 'symptoms', 'patterns', 'changes'],
          })
          .returning();
        cards.push({ kind: 'report', title: 'Your doctor report', reportId: row!.id });
      }
    });

    const idle = greet(await getDossier()).state;
    const say =
      items.length === 0
        ? [{ text: 'No problem, I haven’t saved anything.' }]
        : [
            { text: 'Done. It’s on your calendar.', card: cards[0] },
            ...cards.slice(1).map((card) => ({ text: '', card })),
          ];
    const said = items.length === 0 ? 'Don’t save anything' : 'Add to my calendar';
    await saveTurn(db, id, { say, state: idle }, said, now);
    return getConversation(db, session, id);
  },
);

route(
  chat,
  'delete',
  '/conversations/{id}',
  { tag, summary: 'Delete a conversation. Tasks it made stay.', result: Done },
  async ({ db, session, id }) => {
    await db.delete(table.conversations).where(ownedBy(table.conversations, session, id));
    return done;
  },
);

route(
  chat,
  'delete',
  '/conversations',
  { tag, summary: 'Clear chat history', result: Done },
  async ({ db, session }) => {
    await db.delete(table.conversations).where(eq(table.conversations.sessionId, session.id));
    return done;
  },
);
