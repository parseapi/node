import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parseAPI } from '../src/index.js';

it('keeps matched City facts and cursor when source and score are absent', async () => {
 const rows = JSON.parse(readFileSync(new URL('./fixtures/noise-approved.json', import.meta.url), 'utf8')).filter((row: { id: string }) => row.id.startsWith('city-'));
 let calls = 0;
 const client = parseAPI('fixture', { retries: 0, fetch: async (_url, init) => {
  expect(new Headers(init?.headers).get('X-API-Version')).toBe('2.4.0');
  const page = rows[calls++].body;
  return Response.json({ q: page.q, match: page.match, cities: page.data, next: page.next_cursor ? '/city?cursor=' + encodeURIComponent(page.next_cursor) : null });
 } });
 for (const row of rows) {
  const result = await client.city.search(row.body.q, { match: row.body.match });
  expect(result.cities).toEqual(row.body.data);
  expect(result.next ? new URL(result.next, 'http://localhost').searchParams.get('cursor') : null).toBe(row.body.next_cursor ?? null);
 }
 expect(calls).toBe(rows.length);
});
