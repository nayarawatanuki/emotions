const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readActivityFields } = require('../src/activity-fields.mjs');

const complete = {
    name: 'Atividade 1',
    emotion: 'Raiva',
    response1: 'Alegria',
    response2: 'Medo',
    response3: 'raiva',
    image_description: 'Sobrancelhas franzidas e boca aberta.',
    message: 'Olá, eu sou a raiva!',
};

test('requires every activity field and canonicalizes the correct answer', () => {
    for (const key of Object.keys(complete)) {
        assert.ok(readActivityFields({ ...complete, [key]: '  ' }).error, key);
    }
    assert.ok(readActivityFields().error);
    assert.equal(readActivityFields(complete).fields.emotion, complete.response3);
});

test('rejects missing correct answers and duplicate alternatives', () => {
    assert.ok(readActivityFields({ ...complete, response3: 'Surpresa' }).error);
    assert.ok(readActivityFields({ ...complete, response2: ' RAIVA ' }).error);
});
