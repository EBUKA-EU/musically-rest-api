import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helpers.js';

const { request } = await startApp();
const track = { Name: 'Test', AlbumId: 1, MediaTypeId: 1, Milliseconds: 1000 };

describe('validation', () => {
    const invalid = [
        ['a missing name', 'POST', '/api/artists', {}],
        ['a blank name', 'POST', '/api/artists', { Name: '   ' }],
        ['a name that is too long', 'POST', '/api/artists', { Name: 'x'.repeat(121) }],
        ['an unknown field', 'POST', '/api/artists', { Name: 'x', 'Name) VALUES (1);--': 'y' }],
        ['an empty update', 'PATCH', '/api/artists/1', {}],
        ['a missing title', 'POST', '/api/albums', { ArtistId: 1 }],
        ['a negative duration', 'POST', '/api/tracks', { ...track, Milliseconds: -5 }],
        ['a negative price', 'POST', '/api/tracks', { ...track, UnitPrice: -1 }]
    ];

    for (const [name, method, path, body] of invalid) {
        it(`rejects ${name}`, async () => {
            const response = await request(method, path, body);
            assert.equal(response.status, 422);
            assert.ok(response.body.validation.body.message);
        });
    }

    it('trims names before saving', async () => {
        const { body } = await request('POST', '/api/artists', { Name: '  Trimmed  ' });
        assert.equal((await request('GET', `/api/artists/${body.lastInsertRowid}`)).body.Name, 'Trimmed');
    });
});

describe('references to missing records', () => {
    const missing = [
        ['artist', 'POST', '/api/albums', { Title: 'x', ArtistId: 99999 }],
        ['album', 'POST', '/api/tracks', { ...track, AlbumId: 99999 }],
        ['media type', 'PATCH', '/api/tracks/1', { MediaTypeId: 99999 }]
    ];

    for (const [name, method, path, body] of missing) {
        it(`rejects a missing ${name}`, async () => {
            const response = await request(method, path, body);
            assert.equal(response.status, 422);
            assert.equal(response.body.validation.body.message, 'A referenced record does not exist');
        });
    }
});

describe('error responses', () => {
    it('returns JSON for malformed JSON', async () => {
        const { status, body } = await request('POST', '/api/artists', '{bad');
        assert.equal(status, 400);
        assert.ok(body.message);
    });

    it('returns JSON for an unknown API route', async () => {
        const { status, body } = await request('GET', '/api/nope');
        assert.equal(status, 404);
        assert.equal(body.message, 'Endpoint not found');
    });
});
