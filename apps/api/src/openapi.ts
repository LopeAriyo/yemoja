import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { createApp } from './app';
import { createDatabase } from './db/client';

const app = createApp({ db: await createDatabase() });
const response = await app.request('/openapi.json');
await writeFile(
  fileURLToPath(new URL('../openapi.json', import.meta.url)),
  `${JSON.stringify(await response.json(), null, 2)}\n`,
);
process.exit(0);
