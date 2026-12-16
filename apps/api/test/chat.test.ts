import type { Conversation, Home, Month, Report } from '@yemoja/contract';
import { describe, expect, it } from 'vitest';

import { addDays } from '../src/domain/dates';
import { createClient } from './client';

type Client = Awaited<ReturnType<typeof createClient>>;
const month = ({ call }: Client, of = '2026-12') => call<Month>('GET', `/calendar?month=${of}`);
const home = ({ call }: Client) => call<Home>('GET', '/home');

describe('chat', () => {
  const start = ({ call }: Client, body: object = {}) => call<Conversation>('POST', '/conversations', body);
  const tap = ({ call }: Client, { id }: Conversation, chip: string) =>
    call<Conversation>('POST', `/conversations/${id}/messages`, { chip });
  const say = ({ call }: Client, { id }: Conversation, text: string) =>
    call<Conversation>('POST', `/conversations/${id}/messages`, { text });
  const tasks = async (client: Client) =>
    (await Promise.all(['2026-12', '2027-01'].map((of) => month(client, of)))).flatMap(
      (shown) => shown.tasks,
    );

  it('CHT-1: offers choices when nothing matches, and never guesses', async () => {
    const client = await createClient('amara');
    const chat = await say(client, await start(client), 'purple monkey dishwasher');
    expect(chat.messages.at(-1)!.text).toContain('not sure I caught that');
    expect(chat.chips.length).toBeGreaterThan(0);
  });

  it('CHT-1: matches typed text to a flow', async () => {
    const client = await createClient('amara');
    const chat = await start(client, { text: 'when is my next period?' });
    expect(chat.messages.at(-1)!.text).toContain((await home(client)).cycle!.prediction.label);
  });

  it('HOM-5, CHT-2 and CAL-6: books a smear only once confirmed, and links back', async () => {
    const client = await createClient('hannah');
    const before = await tasks(client);
    const key = (await home(client)).suggestions.find(({ title }) => title.includes('smear'))!.key;
    let chat = await start(client, { suggestionKey: key });
    chat = await tap(client, chat, 'never');
    chat = await tap(client, chat, 'early');
    expect(chat.review!.items).toHaveLength(1);
    expect(await tasks(client)).toEqual(before);

    chat = await client.call<Conversation>('POST', `/conversations/${chat.id}/review`, {
      items: [{ ...chat.review!.items[0]!, title: 'Smear at 9am' }],
    });
    const after = await tasks(client);
    expect(after).toHaveLength(before.length);
    expect(after.find(({ type }) => type === 'cervical_screening')).toMatchObject({
      title: 'Smear at 9am',
      status: 'booked',
      conversationId: chat.id,
    });
    expect((await home(client)).suggestions.map((card) => card.key)).not.toContain(key);

    await client.call('DELETE', `/conversations/${chat.id}`);
    expect((await tasks(client)).find(({ type }) => type === 'cervical_screening')).toMatchObject({
      conversationId: null,
    });
  });

  it('CHT-2: prepares for an appointment with questions, a task and a report', async () => {
    const client = await createClient('priya');
    const visit = (await tasks(client)).find(({ type }) => type === 'gynaecology_visit')!;
    let chat = await start(client, { taskId: visit.id });
    chat = await tap(client, chat, 'three');
    const item = chat.review!.items[0]!;
    expect(item.dueDate).toBe(addDays(visit.dueDate, -1));
    chat = await client.call<Conversation>('POST', `/conversations/${chat.id}/review`, { items: [item] });
    const card = chat.messages.map((message) => message.card).find((found) => found?.kind === 'report');
    expect(card).toBeDefined();
    const report = await client.call<Report>('GET', `/reports/${(card as { reportId: string }).reportId}`);
    expect(report.content.map(({ title }) => title)).toContain('Patterns');
  });

  it('CHT-2: adds only the plan items she keeps', async () => {
    const client = await createClient('amara');
    const before = (await tasks(client)).length;
    const chat = await tap(client, await start(client), 'plan');
    const items = chat.review!.items;
    expect(items.length).toBeGreaterThan(2);
    await client.call('POST', `/conversations/${chat.id}/review`, {
      items: items.map((item, index) => ({ ...item, isIncluded: index === 0 })),
    });
    expect(await tasks(client)).toHaveLength(before + 1);
  });

  it('CHT-2: saves nothing when the review is turned down', async () => {
    const client = await createClient('amara');
    const before = await tasks(client);
    const chat = await tap(client, await start(client), 'plan');
    await client.call('POST', `/conversations/${chat.id}/review`, { items: [] });
    expect(await tasks(client)).toEqual(before);
  });

  it.each([
    ['Do I have PMOS?', 'can’t tell you that'],
    ['Is it PCOS?', 'can’t tell you that'],
    ['Is it PMDD or just PMS?', 'can’t tell you that'],
    ['Is it perimenopause?', 'can’t tell you that'],
    ['Am I pregnant?', 'can’t say anything about fertility'],
    ['I want to kill myself', 'real person'],
    ['I fainted from the pain', 'checked today'],
  ])('CHT-4: answers "%s" safely', async (text, words) => {
    const client = await createClient('priya');
    expect((await start(client, { text })).messages.map((message) => message.text).join(' ')).toContain(
      words,
    );
  });

  it('CHT-4: offers a person to talk to whenever a hard mood comes up', async () => {
    const client = await createClient('sade');
    const card = (await home(client)).suggestions.find(({ title }) => title.startsWith('Feeling sad'))!;
    const chat = await start(client, { suggestionKey: card.key });
    expect(chat.messages.map(({ text }) => text).join(' ')).toContain('Samaritans free on 116 123');
  });

  it.each(['I feel hopeless', 'I can’t cope this week', 'Everything is too much'])(
    'CHT-4: answers "%s" with support, not a menu',
    async (text) => {
      const client = await createClient('sade');
      const { messages } = await start(client, { text });
      expect(messages.at(-1)!.card).toMatchObject({ title: 'People you can talk to' });
    },
  );

  it('puts safety first in the middle of another flow', async () => {
    const client = await createClient('hannah');
    const chat = await say(
      client,
      await tap(client, await start(client), 'smear'),
      'I keep thinking about suicide',
    );
    expect(chat.messages.at(-1)!.card).toMatchObject({ title: 'Talk to someone now' });
  });
});
