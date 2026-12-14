const assert = require('node:assert/strict');
const { once } = require('node:events');
const { mkdtemp, readFile, readdir, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const { Op } = require('sequelize');
const { localImages } = require('../src/backend/connection/imageUploads');
const Kid = require('../src/backend/models/Kid');
const { list } = require('../src/backend/controllers/KidController');

test('decodes and rewrites genuine images before storing uploads', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'emotions-upload-'));
    const app = express();
    app.post('/upload', multer(localImages(folder)).single('image'), (request, response) => {
        response.status(201).send(request.file.filename);
    });
    app.use((error, _request, response, _next) => response.sendStatus(error.status ?? 500));
    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');

    function upload(bytes, type) {
        const form = new FormData();
        form.append('image', new Blob([bytes], { type }), 'activity.png');
        return fetch(`http://127.0.0.1:${server.address().port}/upload`, { method: 'POST', body: form });
    }

    try {
        const image = await sharp({ create: { width: 2, height: 2, channels: 3, background: 'white' } }).png().toBuffer();
        assert.equal((await upload(Buffer.from('Sample text'), 'image/png')).status, 415);
        assert.equal((await upload(image, 'image/jpeg')).status, 415);
        assert.deepEqual(await readdir(folder), []);

        const saved = await upload(image, 'image/png');
        assert.equal(saved.status, 201);
        const file = await saved.text();
        assert.match(file, /^[a-f0-9-]+\.png$/);
        const output = await readFile(join(folder, file));
        assert.equal((await sharp(output).metadata()).format, 'png');
    } finally {
        await new Promise((resolve) => server.close(resolve));
        await rm(folder, { recursive: true, force: true });
    }
});

test('directory cursor bounds the query and never selects the access code', async (context) => {
    const findAll = context.mock.method(Kid, 'findAll', async () =>
        Array.from({ length: 11 }, (_, index) => ({ id: 10 + index })));
    const response = { json(value) { return value; }, sendStatus(code) { return code; } };

    const first = await list({ query: { after: '9' } }, response);
    assert.deepEqual(findAll.mock.calls[0].arguments[0], {
        attributes: { exclude: ['code'] },
        where: { id: { [Op.gt]: 9 } },
        order: [['id', 'ASC']],
        limit: 11,
    });
    assert.equal(first.items.length, 10);
    assert.equal(first.nextCursor, 19);
    assert.equal(await list({ query: { after: ['1', '2'] } }, response), 400);
    assert.equal(findAll.mock.callCount(), 1);
});
