const assert = require('node:assert/strict');
const { test } = require('node:test');
const { origin, requestOrigin } = require('../src/backend/auth/session');

test('legacy API accepts safe reads and only allows writes from the configured origin', () => {
    for (const [method, header, expected] of [
        ['GET', undefined, 'next'],
        ['POST', origin, 'next'],
        ['POST', undefined, 403],
        ['DELETE', 'https://example.invalid', 403]
    ]) {
        const request = { method, get: (name) => name === 'origin' ? header : undefined };
        assert.equal(requestOrigin(request, { sendStatus: (status) => status }, () => 'next'), expected);
    }
});
