import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import { ApiError } from '@yemoja/contract';
import type { Context } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

import type { Database } from './db/client';
import type { Dossier } from './domain/dossier';
import { loadDossier, type SessionRow } from './store';

export interface Env {
  Variables: { db: Database; now: () => Date; session: SessionRow };
}

export function fail(status: ContentfulStatusCode, message: string): never {
  throw new HTTPException(status, { message });
}

export const createRouter = () =>
  new OpenAPIHono<Env>({
    defaultHook: (result) => {
      if (!result.success) fail(422, 'Something in that did not look right. Check it and try again.');
    },
  });

export interface Request<Body> {
  db: Database;
  session: SessionRow;
  now: Date;
  body: Body;
  /** The `{id}` in the path, or an empty string. */
  id: string;
  query: Record<string, string>;
  getDossier: () => Promise<Dossier>;
}

interface RouteOptions<Body extends z.ZodType, Result extends z.ZodType> {
  tag: string;
  summary: string;
  body?: Body;
  query?: z.ZodObject;
  result: Result;
}

/** Adds a route and its OpenAPI entry together, so the two cannot drift. */
export function route<Result extends z.ZodType, Body extends z.ZodType = z.ZodUndefined>(
  router: OpenAPIHono<Env>,
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  path: string,
  { tag, summary, body, query, result }: RouteOptions<Body, Result>,
  handle: (request: Request<z.infer<Body>>) => Promise<z.infer<Result>>,
) {
  const definition = createRoute({
    method,
    path,
    tags: [tag],
    summary,
    request: {
      ...(path.includes('{id}') && { params: z.object({ id: z.string().max(120) }) }),
      ...(query && { query }),
      ...(body && { body: { required: true, content: { 'application/json': { schema: body } } } }),
    },
    responses: {
      200: { description: 'OK', content: { 'application/json': { schema: result } } },
      default: { description: 'What went wrong', content: { 'application/json': { schema: ApiError } } },
    },
  });

  // The helper checks types at its own edges. Hono cannot follow them through
  // a generic route, so the handler itself is loosely typed.
  const handler = async (context: Context<Env>) => {
    const db = context.get('db');
    const session = context.get('session');
    const now = context.get('now')();
    const request = context.req as unknown as { valid: (target: 'json' | 'query') => never };
    const value = await handle({
      db,
      session,
      now,
      body: body ? request.valid('json') : (undefined as never),
      id: context.req.param('id') ?? '',
      query: query ? request.valid('query') : {},
      getDossier: () => loadDossier(db, session, now),
    });
    return context.json(value as never, 200);
  };
  router.openapi(definition, handler as never);
}

export const Done = z.object({ ok: z.literal(true) });
export const done = { ok: true } as const;
