import { unlink } from 'node:fs/promises';
import express from 'express';
import { db } from '../utils/db.js';
import { celebrate, Segments } from 'celebrate';
import { updateAlbumSchema, createAlbumSchema } from '../utils/schemas.js';
import { generateInsertStatement, generateUpdateStatement, generateDeleteStatement } from '../utils/sqlGenerator.js';
import uploadAlbumArt from '../utils/upload.js';

const router = express.Router();


// GET A SINGLE ALBUM BY ID
router.get('/:id', (req, res) => {
    const album = db.prepare('SELECT * FROM albums WHERE AlbumId = ?;').get(req.params.id);

    if (!album) {
        return res.status(404).send();
    }

    console.log(album);
    res.json(album);
});


// GET TRACKS FOR SPECIFIC ALBUM
router.get('/:id/tracks', (req, res) => {
    const albumId = req.params.id;
    const album = db.prepare('SELECT * FROM albums WHERE AlbumId = ?;').get(albumId);

    if (!album) {
        return res.status(404).send();
    }

    const albumTracks = db.prepare('SELECT * FROM tracks WHERE AlbumId = ?;').all(albumId);
    console.log(albumTracks);
    res.json(albumTracks);
});


// CREATE NEW ALBUM
router.post('/', celebrate({ [Segments.BODY]: createAlbumSchema }), (req, res) => {
    const { sql, values } = generateInsertStatement(req.body, 'albums');
    const result = db.prepare(sql).run(values);

    res.status(201).json(result);
});


// UPDATE EXISTING ALBUM
router.patch('/:id', celebrate({ [Segments.BODY]: updateAlbumSchema }), (req, res) => {
    const { sql, values } = generateUpdateStatement(req.body, 'albums', 'AlbumId', req.params.id);
    const { changes } = db.prepare(sql).run(values);

    res.status(changes ? 204 : 404).send();
});


// DELETE ALBUM
router.delete('/:id', (req, res) => {
    const { sql, values } = generateDeleteStatement('albums', 'AlbumId', req.params.id);
    const { changes } = db.prepare(sql).run(values);

    res.status(changes ? 204 : 404).send();
});


// UPLOAD ALBUM ART
router.post('/:id/albumart', uploadAlbumArt, async (req, res) => {
    const { filename, path } = req.file;
    let saved = false;

    try {
        const { changes } = db.prepare('UPDATE albums SET AlbumArt = ? WHERE AlbumId = ?;').run(filename, req.params.id);
        saved = changes > 0;
    } finally {
        // don't leave files behind that no album refers to
        if (!saved) {
            await unlink(path).catch((err) => console.error(err));
        }
    }

    if (!saved) {
        return res.status(404).send();
    }

    // the upload page reads "filename"; "AlbumArt" matches the database column
    res.json({ AlbumArt: filename, filename });
});


export default router;
