const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const express = require('express');
const Administrator = require('../src/backend/models/Administrator');
const Kid = require('../src/backend/models/Kid');
const { origin, requestOrigin } = require('../src/backend/auth/session');
const administrators = require('../src/backend/routes/Administrators');
const kids = require('../src/backend/routes/Kids');

test('TCC sessions enforce roles and omit credentials from directory responses', async (t) => {
    t.mock.method(Administrator, 'findOne', async ({ where }) =>
        where.password === 'fixture' ? { id: 1 } : null);
    t.mock.method(Kid, 'findOne', async () => ({ id: 2 }));
    t.mock.method(Administrator, 'findAll', async ({ attributes }) => {
        assert.deepEqual(attributes.exclude, ['password']);
        return [{ id: 1, user: 'professional' }];
    });
    t.mock.method(Kid, 'findAll', async ({ attributes }) => {
        assert.deepEqual(attributes.exclude, ['code']);
        return [{ id: 2, name: 'Criança' }];
    });

    const app = express();
    app.use(requestOrigin, express.json(), administrators, kids);
    const server = app.listen(0, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');
    const base = 'http://127.0.0.1:' + server.address().port;
    const login = (path, payload) => fetch(base + path, {
        method: 'POST',
        headers: { Origin: origin, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const sessionCookie = (response) => response.headers.get('set-cookie').split(';', 1)[0];

    assert.equal((await fetch(base + '/api/administrators')).status, 401);
    assert.equal((await login('/api/administrators/login', { user: 'professional', password: 'wrong' })).status, 401);
    const child = await login('/api/kids/login', { user: 'child', code: 'fixture' });
    assert.equal(await child.json(), 2);
    assert.equal((await fetch(base + '/api/administrators', {
        headers: { Cookie: sessionCookie(child) }
    })).status, 403);

    const professional = await login('/api/administrators/login', { user: 'professional', password: 'fixture' });
    assert.equal(await professional.json(), 1);
    const headers = { Cookie: sessionCookie(professional) };
    assert.deepEqual(await (await fetch(base + '/api/administrators', { headers })).json(),
        [{ id: 1, user: 'professional' }]);
    assert.deepEqual(await (await fetch(base + '/api/kids', { headers })).json(),
        [{ id: 2, name: 'Criança' }]);
});
