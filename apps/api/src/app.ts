import { z } from '@hono/zod-openapi';
import { Persona, Quiz, REPORT_MONTHS, type Report, Session, SessionInput } from '@yemoja/contract';
import { count, eq } from 'drizzle-orm';
import type { Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';

import { createRouter, done, Done, type Env, fail, route } from './api';
import { getPersona, PERSONAS, toPublicPersona } from './content/personas';
import { createPersona, getQuiz } from './content/quiz';
import type { Database } from './db/client';
import * as table from './db/schema';
import { isTimezone, localNow } from './domain/dates';
import { buildRecentReport } from './domain/report';
import { createLimiter } from './limits';
import { calendar } from './routes/calendar';
import { chat } from './routes/chat';
import { home } from './routes/home';
import { getReport, insights, renderReport } from './routes/insights';
import { journal } from './routes/journal';
import { createSession, findSession, loadDossier, type SessionRow } from './store';

interface AppOptions {
  db: Database;
  /** Passed in so tests can hold the date still. */
  now?: () => Date;
  /** Who is calling, for rate limiting. */
  getAddress?: (context: { env: unknown }) => string;
  /** Rate limits, on unless a test turns them off. */
  isLimited?: boolean;
}

const MAX_ROWS = 1000;

const toPublicSession = (session: SessionRow, now: Date) => ({
  id: session.id,
  persona: toPublicPersona(session.persona),
  today: localNow(now, session.timezone).date,
  expiresAt: session.expiresAt.toISOString(),
});

export function createApp({
  db,
  now = () => new Date(),
  getAddress = () => 'local',
  isLimited = true,
}: AppOptions) {
  const app = createRouter();
  const isWithinLimit = createLimiter({ requests: 300, seconds: 60 });
  const canStart = createLimiter({ requests: 30, seconds: 600 });

  app.onError((error, context) => {
    if (error instanceof HTTPException) return context.json({ error: error.message }, error.status);
    console.error(error);
    return context.json({ error: 'Something went wrong on our side. Try again in a moment.' }, 500);
  });
  app.notFound((context) => context.json({ error: 'Not found.' }, 404));

  app.use(cors({ origin: '*', allowHeaders: ['Authorization', 'Content-Type', 'X-Timezone'] }));
  app.use(bodyLimit({ maxSize: 64 * 1024, onError: () => fail(413, 'That’s too much to send in one go.') }));
  app.use(async (context, next) => {
    if (isLimited && !isWithinLimit(getAddress(context), now()))
      fail(429, 'That’s a lot at once. Try again in a minute.');
    context.set('db', db);
    context.set('now', now);
    await next();
  });

  app.doc('/openapi.json', { openapi: '3.1.0', info: { title: 'Yemoja API', version: '1.0.0' } });

  route(
    app,
    'get',
    '/personas',
    { tag: 'Demo', summary: 'Who you can sign in as', result: z.array(Persona) },
    async () => PERSONAS.map(toPublicPersona),
  );

  route(
    app,
    'get',
    '/quiz',
    { tag: 'Demo', summary: 'What the sign up quiz offers', result: Quiz },
    async () => getQuiz(),
  );

  app.use('/sessions', async (context, next) => {
    if (isLimited && context.req.method === 'POST' && !canStart(getAddress(context), now()))
      fail(429, 'That’s a lot of new demos. Try again in a few minutes.');
    await next();
  });
  app.post('/sessions', async (context) => {
    const input = SessionInput.safeParse(await context.req.json().catch(() => null));
    const timezone = context.req.header('X-Timezone') ?? 'Europe/London';
    if (!input.success || !isTimezone(timezone))
      fail(422, 'Something is missing. Check your answers and try again.');
    const persona = 'quiz' in input.data ? createPersona(input.data.quiz) : getPersona(input.data.personaId);
    if (!persona) fail(422, 'That was not one of the choices. Try again.');
    const session = await createSession(db, persona, timezone, now());
    return context.json(toPublicSession(session, now()));
  });
  app.openAPIRegistry.registerPath({
    method: 'post',
    path: '/sessions',
    tags: ['Demo'],
    summary: 'Sign in as someone on the list, or sign up as someone new. Creates a sandbox that lasts a day.',
    request: { body: { content: { 'application/json': { schema: SessionInput } } } },
    responses: { 200: { description: 'OK', content: { 'application/json': { schema: Session } } } },
  });

  const sandbox = createRouter();
  sandbox.use(async (context, next) => {
    const id = context.req.header('Authorization')?.replace(/^Bearer /, '');
    const session = id ? await findSession(db, id, now()) : null;
    if (!session) fail(401, 'This demo has ended. Sign in to start again.');
    if (context.req.method === 'POST') {
      // Room for any real demo, and a ceiling for a script that keeps posting.
      for (const source of [
        table.entries,
        table.tasks,
        table.conversations,
        table.periods,
        table.markers,
        table.reports,
      ]) {
        const [total] = await db
          .select({ rows: count() })
          .from(source)
          .where(eq(source.sessionId, session.id));
        if ((total?.rows ?? 0) >= MAX_ROWS) fail(422, 'This demo is full. Sign out and back in to carry on.');
      }
    }
    context.set('session', session);
    await next();
  });

  route(
    sandbox,
    'get',
    '/session',
    { tag: 'Demo', summary: 'The current sandbox', result: Session },
    async ({ session, now: time }) => toPublicSession(session, time),
  );
  route(
    sandbox,
    'delete',
    '/session',
    { tag: 'Demo', summary: 'Leave and delete the sandbox', result: Done },
    async ({ session }) => {
      await db.delete(table.sessions).where(eq(table.sessions.id, session.id));
      return done;
    },
  );

  const sendPdf = async (context: Context<Env>, report: Report) =>
    context.body(await renderReport(report), 200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="yemoja-doctor-report.pdf"',
    });

  /** The ready-made ones, worked out on the spot and not saved. */
  sandbox.get('/reports/last/:months/pdf', async (context) => {
    const months = REPORT_MONTHS.find((option) => String(option) === context.req.param('months'));
    if (!months) return context.json({ error: 'Reports go back 6, 3 or 1 months.' }, 422);
    const dossier = await loadDossier(db, context.get('session'), now());
    return sendPdf(context, buildRecentReport(months, dossier));
  });

  sandbox.get('/reports/:id/pdf', async (context) => {
    const session = context.get('session');
    const report = await getReport({
      db,
      session,
      id: context.req.param('id'),
      getDossier: () => loadDossier(db, session, now()),
    });
    return sendPdf(context, report);
  });

  for (const tab of [home, calendar, journal, insights, chat]) sandbox.route('/', tab);
  app.route('/', sandbox);
  return app;
}
