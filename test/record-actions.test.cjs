const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const express = require('express');
const Activity = require('../src/backend/models/Activity');
const Administrator = require('../src/backend/models/Administrator');
const Result = require('../src/backend/models/Result');
const Reward = require('../src/backend/models/Reward');
const administrators = require('../src/backend/controllers/AdministratorController');
const results = require('../src/backend/controllers/ResultController');
const rewards = require('../src/backend/controllers/RewardController');

async function serve(t, controller) {
    const app = express();
    app.use(express.json());
    app.route('/:id').put(controller.update).delete(controller.delete);
    const server = app.listen(0, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');
    return (method, body) => fetch(`http://127.0.0.1:${server.address().port}/7`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(2000),
    });
}

test('reward actions change only the reward', async (t) => {
    const changeActivity = t.mock.method(Activity, 'update', async () => [1]);
    const removeResult = t.mock.method(Result, 'destroy', async () => 1);
    const removeReward = t.mock.method(Reward, 'destroy', async () => 1);
    const update = t.mock.fn(async (fields) => ({ id: 7, ...fields }));
    t.mock.method(Reward, 'findByPk', async () => ({ update }));
    const request = await serve(t, rewards);

    assert.equal((await request('PUT', { message: ' ' })).status, 400);
    assert.deepEqual(await (await request('PUT', { message: 'Muito bem!' })).json(), { id: 7, message: 'Muito bem!' });
    assert.equal((await request('DELETE')).status, 204);
    assert.deepEqual(removeReward.mock.calls[0].arguments, [{ where: { id: '7' } }]);
    assert.equal(changeActivity.mock.callCount(), 0);
    assert.equal(removeResult.mock.callCount(), 0);

    removeReward.mock.mockImplementation(async () => 0);
    assert.equal((await request('DELETE')).status, 404);
});

test('result updates validate and change only the result', async (t) => {
    const changeActivity = t.mock.method(Activity, 'update', async () => [1]);
    const update = t.mock.fn(async () => {});
    t.mock.method(Result, 'findByPk', async () => ({
        id: 7, activity_id: 3, update,
        activities: { response1: 'Raiva', response2: 'Alegria', response3: 'Medo' },
    }));
    const request = await serve(t, results);

    assert.equal((await request('PUT', { response: 'Nojo', tries: 1, time: 5 })).status, 400);
    assert.equal(update.mock.callCount(), 0);
    const fields = { response: 'Raiva', tries: 2, time: 5 };
    assert.deepEqual(await (await request('PUT', fields)).json(), { id: 7, activity_id: 3, ...fields });
    assert.deepEqual(update.mock.calls[0].arguments, [fields]);
    assert.equal(changeActivity.mock.callCount(), 0);
});

test('administrator removal deletes the record and always answers', async (t) => {
    const remove = t.mock.method(Administrator, 'destroy', async () => 1);
    const request = await serve(t, administrators);

    assert.equal((await request('DELETE')).status, 204);
    assert.deepEqual(remove.mock.calls[0].arguments, [{ where: { id: '7' } }]);
    remove.mock.mockImplementation(async () => 0);
    assert.equal((await request('DELETE')).status, 404);
});
