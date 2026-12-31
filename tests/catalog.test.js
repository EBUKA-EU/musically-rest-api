import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helpers.js';

const { request } = await startApp();

const resources = [
    { path: '/api/artists', id: 'ArtistId', create: { Name: 'Test Artist' }, update: { Name: 'Renamed' } },
    { path: '/api/albums', id: 'AlbumId', create: { Title: 'Test Album', ArtistId: 1, ReleaseYear: 2020 }, update: { Title: 'Renamed' } },
    { path: '/api/tracks', id: 'TrackId', create: { Name: 'Test Track', AlbumId: 1, MediaTypeId: 1, Milliseconds: 60000 }, update: { Name: 'Renamed' } }
];

for (const { path, id, create, update } of resources) {
    describe(path, () => {
        it('creates, reads, updates and deletes a record', async () => {
            const created = await request('POST', path, create);
            assert.equal(created.status, 201);
            const url = `${path}/${created.body.lastInsertRowid}`;

            const { status, body } = await request('GET', url);
            assert.equal(status, 200);
            assert.equal(body[id], created.body.lastInsertRowid);
            for (const [field, value] of Object.entries(create)) {
                assert.equal(body[field], value);
            }

            assert.equal((await request('PATCH', url, update)).status, 204);
            assert.deepEqual((await request('GET', url)).body, { ...body, ...update });

            assert.equal((await request('DELETE', url)).status, 204);
            assert.equal((await request('GET', url)).status, 404);
        });

        it('returns 404 for a missing record', async (t) => {
            // a handler that keeps running after its 404 makes Express log an error
            const logged = t.mock.method(console, 'error', () => {});

            assert.equal((await request('GET', `${path}/99999`)).status, 404);
            assert.equal((await request('PATCH', `${path}/99999`, update)).status, 404);
            assert.equal((await request('DELETE', `${path}/99999`)).status, 404);
            assert.equal(logged.mock.callCount(), 0);
        });
    });
}

describe('related records', () => {
    it('lists albums for an artist and tracks for an album', async () => {
        const albums = await request('GET', '/api/artists/1/albums');
        assert.equal(albums.status, 200);
        assert.ok(albums.body.length > 0);
        assert.ok(albums.body.every((album) => album.ArtistId === 1));

        const tracks = await request('GET', '/api/albums/1/tracks');
        assert.equal(tracks.status, 200);
        assert.ok(tracks.body.length > 0);
        assert.ok(tracks.body.every((track) => track.AlbumId === 1));
    });

    it('returns 404 when the parent is missing', async () => {
        assert.equal((await request('GET', '/api/artists/99999/albums')).status, 404);
        assert.equal((await request('GET', '/api/albums/99999/tracks')).status, 404);
    });

    it('deletes albums and tracks along with their artist', async () => {
        const artist = await request('POST', '/api/artists', { Name: 'Cascade' });
        const album = await request('POST', '/api/albums', { Title: 'Cascade', ArtistId: artist.body.lastInsertRowid });
        const track = await request('POST', '/api/tracks', { Name: 'Cascade', AlbumId: album.body.lastInsertRowid, MediaTypeId: 1, Milliseconds: 1000 });

        await request('DELETE', `/api/artists/${artist.body.lastInsertRowid}`);

        assert.equal((await request('GET', `/api/albums/${album.body.lastInsertRowid}`)).status, 404);
        assert.equal((await request('GET', `/api/tracks/${track.body.lastInsertRowid}`)).status, 404);
    });
});

describe('search and lookup lists', () => {
    it('finds artists by partial name, ignoring case', async () => {
        const { status, body } = await request('GET', '/api/artists/search/ac%2Fdc');
        assert.equal(status, 200);
        assert.deepEqual(body, [{ ArtistId: 1, Name: 'AC/DC' }]);
    });

    it('returns an empty list when nothing matches', async () => {
        assert.deepEqual((await request('GET', '/api/artists/search/zzzz')).body, []);
    });

    for (const path of ['/api/artists', '/api/mediatypes', '/api/themes']) {
        it(`lists ${path}`, async () => {
            const { status, body } = await request('GET', path);
            assert.equal(status, 200);
            assert.ok(body.length > 0);
        });
    }
});
