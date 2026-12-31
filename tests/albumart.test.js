import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { startApp } from './helpers.js';

const { request, uploadDir } = await startApp();

function form(type, { field = 'albumart', name = 'cover.png', data = 'image data' } = {}) {
    const body = new FormData();
    body.append(field, new Blob([data], { type }), name);
    return body;
}

describe('POST /api/albums/:id/albumart', () => {
    afterEach(() => {
        for (const file of readdirSync(uploadDir)) {
            rmSync(join(uploadDir, file));
        }
    });

    it('stores an image, links it to the album and serves it', async () => {
        const { status, body } = await request('POST', '/api/albums/1/albumart', form('image/png'));
        assert.equal(status, 200);
        assert.equal(body.filename, body.AlbumArt);
        assert.equal((await request('GET', '/api/albums/1')).body.AlbumArt, body.filename);

        const image = await request('GET', `/albumart/${body.filename}`);
        assert.equal(image.status, 200);
        assert.equal(image.headers.get('content-type'), 'image/png');
    });

    it('ignores the extension in the client filename', async () => {
        const { body } = await request('POST', '/api/albums/1/albumart', form('image/png', { name: 'page.html' }));
        assert.match(body.filename, /^[A-Za-z0-9]+\.png$/);
    });

    const rejected = [
        ['a file that is not an image', 415, '/api/albums/1/albumart', form('text/html')],
        ['a file over 10 MB', 413, '/api/albums/1/albumart', form('image/png', { data: new Uint8Array(10 * 1024 * 1024 + 1) })],
        ['the wrong field name', 400, '/api/albums/1/albumart', form('image/png', { field: 'other' })],
        ['a request without a file', 400, '/api/albums/1/albumart', new FormData()],
        ['a missing album', 404, '/api/albums/99999/albumart', form('image/png')]
    ];

    for (const [name, expected, path, body] of rejected) {
        it(`rejects ${name} and keeps no file`, async () => {
            assert.equal((await request('POST', path, body)).status, expected);
            assert.deepEqual(readdirSync(uploadDir), []);
        });
    }
});
