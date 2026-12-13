import { expect, it } from 'vitest';
import { parseAPI, ParseAPIError } from '../src/index.js';

it('passes the paid IP city key to City and keeps a name-only IP usable', async () => {
	const key = 'city_9zs9vgmwsdqp';
	const routes: string[] = [];
	const client = parseAPI('fixture', { fetch: async (url, init) => {
		expect(new Headers(init?.headers).get('X-API-Version')).toBe('2.5.0');
		const path = new URL(String(url)).pathname;
		routes.push(path);
		if (path === '/ip/163.5.102.0') return Response.json({ city: key, city_name: 'Amsterdam' });
		if (path === '/city/' + key) return Response.json({ city: key, name: 'Amsterdam' });
		if (path === '/ip/8.8.8.8') return Response.json({ city: null, city_name: 'Mountain View' });
		throw new Error('Unexpected path ' + path);
	} });
	const result = await client.ip('163.5.102.0');
	if (!result.city) throw new Error('Expected a City key');
	expect((await client.city(result.city)).name).toBe(result.city_name);
	expect(await client.ip('8.8.8.8')).toEqual({ city: null, city_name: 'Mountain View' });
	expect(routes).toEqual(['/ip/163.5.102.0', '/city/' + key, '/ip/8.8.8.8']);
	const conflict = ParseAPIError.fromResponse(409, { code: 'ambiguous_city', matches: [{ city: key, name: 'Amsterdam' }] });
	expect(conflict.matches).toEqual([{ city: key, name: 'Amsterdam' }]);
});
