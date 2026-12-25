import test from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import { openDb } from '../src/db';
import { createApp } from '../src/app';

async function start() {
  const db = openDb(':memory:');
  const app = createApp(db);
  const server = await new Promise<Server>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  const base = `http://127.0.0.1:${port}`;

  function client() {
    let cookie = '';
    async function call(method: string, path: string, body?: unknown) {
      const res = await fetch(base + path, {
        method,
        headers: {
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          ...(cookie ? { Cookie: cookie } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      const setCookie = res.headers.get('set-cookie');
      if (setCookie) cookie = setCookie.split(';')[0];
      const text = await res.text();
      return { status: res.status, body: text ? JSON.parse(text) : null };
    }
    return { call };
  }

  return { db, server, client };
}

const close = (server: Server) => new Promise<void>((resolve) => server.close(() => resolve()));

test('auth: signup, session, logout and login', async () => {
  const { server, client } = await start();
  try {
    const c = client();
    assert.equal((await c.call('GET', '/api/auth/me')).status, 401);

    const signup = await c.call('POST', '/api/auth/signup', {
      email: 'Vidar@Example.com',
      password: 'hemmelig123',
      displayName: 'Vidar',
    });
    assert.equal(signup.status, 201);
    assert.equal(signup.body.email, 'vidar@example.com');

    const duplicate = await c.call('POST', '/api/auth/signup', {
      email: 'vidar@example.com',
      password: 'hemmelig123',
    });
    assert.equal(duplicate.status, 409);

    const me = await c.call('GET', '/api/auth/me');
    assert.equal(me.status, 200);
    assert.equal(me.body.displayName, 'Vidar');

    assert.equal((await c.call('POST', '/api/auth/logout')).status, 204);
    assert.equal((await c.call('GET', '/api/auth/me')).status, 401);

    assert.equal(
      (await c.call('POST', '/api/auth/login', { email: 'vidar@example.com', password: 'feil' })).status,
      401,
    );
    const login = await c.call('POST', '/api/auth/login', {
      email: 'vidar@example.com',
      password: 'hemmelig123',
    });
    assert.equal(login.status, 200);
    assert.equal((await c.call('GET', '/api/auth/me')).status, 200);
  } finally {
    await close(server);
  }
});

test('wines: CRUD, open bottle transaction and journal entry', async () => {
  const { server, client } = await start();
  try {
    const c = client();
    assert.equal((await c.call('GET', '/api/wines')).status, 401);

    await c.call('POST', '/api/auth/signup', { email: 'a@example.com', password: 'hemmelig123' });

    const created = await c.call('POST', '/api/wines', {
      name: 'Barolo Riserva',
      producer: 'Casa Aurea',
      year: 2016,
      type: 'Rød',
      qty: 3,
      price: 749,
      slot: 'b4',
      status: 'På topp',
      rating: 94,
      favourite: true,
      style: { shape: 'Bordeaux', glass: 'Mørk grønn', capsule: 'Burgunder' },
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.slot, 'B4');
    assert.equal(created.body.favourite, true);
    assert.equal(created.body.style.shape, 'Bordeaux');

    const id = created.body.id;
    const list = await c.call('GET', '/api/wines');
    assert.equal(list.body.length, 1);

    const patched = await c.call('PATCH', `/api/wines/${id}`, { qty: 4, rating: 96 });
    assert.equal(patched.body.qty, 4);
    assert.equal(patched.body.rating, 96);

    const opened = await c.call('POST', `/api/wines/${id}/open`);
    assert.equal(opened.status, 200);
    assert.equal(opened.body.wine.qty, 3);
    assert.equal(opened.body.journalEntry.wine, 'Barolo Riserva 2016');

    const journal = await c.call('GET', '/api/journal');
    assert.equal(journal.body.length, 1);
    assert.equal(journal.body[0].wineId, id);

    const manualEntry = await c.call('POST', '/api/journal', {
      wineId: id,
      wine: 'Barolo Riserva 2016',
      date: '25.12.2026',
      rating: 80,
      pairing: 'Lammeskank',
      notes: 'Nydelig',
    });
    assert.equal(manualEntry.status, 201);
    assert.equal(manualEntry.body.id > 0, true);

    await c.call('PATCH', `/api/wines/${id}`, { qty: 0 });
    assert.equal((await c.call('POST', `/api/wines/${id}/open`)).status, 409);

    assert.equal((await c.call('DELETE', `/api/wines/${id}`)).status, 204);
    assert.equal((await c.call('GET', '/api/wines')).body.length, 0);
  } finally {
    await close(server);
  }
});

test('isolation: users only see and change their own wines', async () => {
  const { server, client } = await start();
  try {
    const a = client();
    const b = client();
    await a.call('POST', '/api/auth/signup', { email: 'a@example.com', password: 'hemmelig123' });
    await b.call('POST', '/api/auth/signup', { email: 'b@example.com', password: 'hemmelig123' });

    const wine = await a.call('POST', '/api/wines', { name: 'Privat vin', year: 2020 });
    assert.equal((await b.call('GET', '/api/wines')).body.length, 0);
    assert.equal((await b.call('PATCH', `/api/wines/${wine.body.id}`, { qty: 9 })).status, 404);
    assert.equal((await b.call('DELETE', `/api/wines/${wine.body.id}`)).status, 404);
    assert.equal((await a.call('GET', '/api/wines')).body.length, 1);
  } finally {
    await close(server);
  }
});

test('rack: default dimensions, update, clamping and user isolation', async () => {
  const { server, client } = await start();
  try {
    const a = client();
    const b = client();
    await a.call('POST', '/api/auth/signup', { email: 'a@example.com', password: 'hemmelig123' });
    await b.call('POST', '/api/auth/signup', { email: 'b@example.com', password: 'hemmelig123' });

    assert.deepEqual((await a.call('GET', '/api/rack')).body, {
      name: 'Vinskap 1',
      rows: 4,
      cols: 6,
    });
    const updated = await a.call('PUT', '/api/rack', {
      name: 'Kjeller nord',
      rows: 7,
      cols: 8,
    });
    assert.deepEqual(updated.body, { name: 'Kjeller nord', rows: 7, cols: 8 });

    const clamped = await a.call('PUT', '/api/rack', { rows: 99, cols: 0 });
    assert.deepEqual(clamped.body, { name: 'Kjeller nord', rows: 12, cols: 1 });

    // Another user keeps the default rack.
    assert.deepEqual((await b.call('GET', '/api/rack')).body, {
      name: 'Vinskap 1',
      rows: 4,
      cols: 6,
    });
  } finally {
    await close(server);
  }
});

test('chat and settings persist per user', async () => {
  const { server, client } = await start();
  try {
    const c = client();
    await c.call('POST', '/api/auth/signup', { email: 'c@example.com', password: 'hemmelig123' });

    const msg = await c.call('POST', '/api/chat', { role: 'user', text: 'Hva passer til lam?' });
    assert.equal(msg.status, 201);
    await c.call('POST', '/api/chat', { role: 'ai', text: 'Barolo', ids: [1, 2] });
    const messages = await c.call('GET', '/api/chat');
    assert.equal(messages.body.length, 2);
    assert.deepEqual(messages.body[1].ids, [1, 2]);

    await c.call('PUT', '/api/settings', { theme: 'dark', compact: true });
    const settings = await c.call('GET', '/api/settings');
    assert.equal(settings.body.theme, 'dark');
    assert.equal(settings.body.compact, true);

    assert.equal((await c.call('DELETE', '/api/chat')).status, 204);
    assert.equal((await c.call('GET', '/api/chat')).body.length, 0);
  } finally {
    await close(server);
  }
});
