import express from 'express';
import { celebrate, Segments } from 'celebrate';
import { db } from '../utils/db.js';
import { createTrackSchema, updateTrackSchema } from '../utils/schemas.js';
import { generateInsertStatement, generateUpdateStatement, generateDeleteStatement } from '../utils/sqlGenerator.js';

const router = express.Router();


// GET A SINGLE TRACK BY ID
router.get('/:id', (req, res) => {
    const track = db.prepare('SELECT * FROM tracks WHERE TrackId = ?;').get(req.params.id);

    if (!track) {
        return res.status(404).send();
    }

    res.json(track);
});


// CREATE NEW TRACK
router.post('/', celebrate({ [Segments.BODY]: createTrackSchema }), (req, res) => {
    const { sql, values } = generateInsertStatement(req.body, 'tracks');
    const result = db.prepare(sql).run(values);

    res.status(201).json(result);
});


// UPDATE EXISTING TRACK
router.patch('/:id', celebrate({ [Segments.BODY]: updateTrackSchema }), (req, res) => {
    const { sql, values } = generateUpdateStatement(req.body, 'tracks', 'TrackId', req.params.id);
    const { changes } = db.prepare(sql).run(values);

    res.status(changes ? 204 : 404).send();
});


// DELETE TRACK
router.delete('/:id', (req, res) => {
    const { sql, values } = generateDeleteStatement('tracks', 'TrackId', req.params.id);
    const { changes } = db.prepare(sql).run(values);

    res.status(changes ? 204 : 404).send();
});


export default router;
