import express from 'express';
import { celebrate, Segments } from 'celebrate';
import { db } from '../utils/db.js';
import { createArtistSchema, updateArtistSchema } from '../utils/schemas.js';
import { generateUpdateStatement, generateInsertStatement, generateDeleteStatement } from '../utils/sqlGenerator.js';

const router = express.Router();


// SEARCH ARTISTS BY NAME
router.get('/search/:term', (req, res) => {
    const searchPattern = `%${req.params.term}%`;
    const statement = db.prepare('SELECT * FROM artists WHERE Name LIKE ? COLLATE NOCASE;');

    res.json(statement.all(searchPattern));
});


// GET ALBUMS FOR A SPECIFIC ARTIST
router.get('/:id/albums', (req, res) => {
    const artistId = req.params.id;
    const artist = db.prepare('SELECT * FROM artists WHERE ArtistId = ?;').get(artistId);

    if (!artist) {
        return res.status(404).send();
    }

    const artistAlbums = db.prepare('SELECT * FROM albums WHERE ArtistId = ?;').all(artistId);
    console.log(artistAlbums);
    res.json(artistAlbums);
});


// GET ALL ARTISTS
router.get('/', (req, res) => {
    const data = db.prepare('SELECT * FROM artists;').all();
    console.log(data);
    res.json(data);
});


// GET A SINGLE ARTIST BY ID
router.get('/:id', (req, res) => {
    const artist = db.prepare('SELECT * FROM artists WHERE ArtistId = ?;').get(req.params.id);

    if (!artist) {
        return res.status(404).send();
    }

    res.json(artist);
});


// CREATE NEW ARTIST
router.post('/', celebrate({ [Segments.BODY]: createArtistSchema }), (req, res) => {
    const { sql, values } = generateInsertStatement(req.body, 'artists');
    const result = db.prepare(sql).run(values);

    res.status(201).json(result);
});


// UPDATE EXISTING ARTIST
router.patch('/:id', celebrate({ [Segments.BODY]: updateArtistSchema }), (req, res) => {
    const { sql, values } = generateUpdateStatement(req.body, 'artists', 'ArtistId', req.params.id);
    const { changes } = db.prepare(sql).run(values);

    res.status(changes ? 204 : 404).send();
});


// DELETE ARTIST
router.delete('/:id', (req, res) => {
    const { sql, values } = generateDeleteStatement('artists', 'ArtistId', req.params.id);
    const { changes } = db.prepare(sql).run(values);

    res.status(changes ? 204 : 404).send();
});


export default router;
