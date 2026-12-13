import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parseAPI } from '../src/index.js';

it('keeps matched City facts and cursor when source and score are absent', async () => {
 const rows = JSON.parse(readFileSync(new URL('./fixtures/noise-approved.json', import.meta.url), 'utf8')).filter((row: { id: string }) => row.id.startsWith('city-'));
 let calls = 0;
 const client = parseAPI('fixture', { retries: 0, fetch: async (_url, init) => {
  expect(new Headers(init?.headers).get('X-API-Version')).toBe('2.5.0');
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


it('routes directory, language, calendar and account calls', async () => {
 const paths: string[] = [];
 const client = parseAPI('fixture', { fetch: async (url, init) => {
  const request = new Request(url, init);
  paths.push(request.method + ' ' + new URL(request.url).pathname);
  if (request.method === 'POST') expect(await request.json()).toEqual({ text: 'a'.repeat(9000) });
  return Response.json({});
 } });
 await client.continent.list();
 await client.country.list();
 await client.company.domain('example.com');
 await client.company.ticker('ABC');
 await client.company.cik('000123');
 await client.language.detect('hello');
 await client.language.detect('a'.repeat(9000));
 await client.holiday.calendar('US', 2026);
 await client.holiday.range('US', '2026-01-01', '2026-01-07');
 await client.holiday.workdays('US', '2026-01-01', '2026-01-07', '0,6');
 await client.holiday.businessDate('US', '2026-01-15', -2, '0,6');
 await client.account();
 expect(paths).toEqual(['GET /continent', 'GET /country', 'GET /company/domain/example.com',
  'GET /company/ticker/ABC', 'GET /company/cik/000123', 'GET /language/detect', 'POST /language/detect',
  'GET /holiday/US/calendar', 'GET /holiday/US/range', 'GET /holiday/US/workdays',
  'GET /holiday/US/business-date', 'GET /account']);
});
