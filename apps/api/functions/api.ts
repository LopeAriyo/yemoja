import type { Config, Context } from '@netlify/functions';

import { connectToHostedDatabase } from '../src/db/hosted';
import { createHandler } from '../src/hosting';

// Made once, so warm requests reuse the same database connections.
const handle = createHandler(connectToHostedDatabase());

export default (request: Request, context: Context) => handle(request, context);

export const config: Config = { path: '/api/*' };
