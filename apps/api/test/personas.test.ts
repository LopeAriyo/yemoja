import { expect, it } from 'vitest';

import { createClient } from './client';

it('has nine people to choose from', async () => {
  const { call } = await createClient('amara');
  const people = await call<{ name: string }[]>('GET', '/personas');
  expect(people.map(({ name }) => name)).toEqual([
    'Amara',
    'Priya',
    'Tolani',
    'Hannah',
    'Maya',
    'Chloe',
    'Sade',
    'Joanne',
    'Imani',
  ]);
});

it('describes itself with OpenAPI', async () => {
  const { app } = await createClient('amara');
  const spec = (await (await app.request('/openapi.json')).json()) as { paths: object };
  expect(Object.keys(spec.paths)).toEqual(expect.arrayContaining(['/personas', '/sessions']));
});
