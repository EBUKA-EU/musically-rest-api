import express from 'express';
import { celebrate, Segments } from 'celebrate';
import { db } from '../utils/db.js';
import { createTrackSchema, updateTrackSchema } from '../utils/schemas.js';
import { generateInsertStatement, generateUpdateStatement, generateDeleteStatement } from '../utils/sqlGenerator.js';

const router = express.Router();


//End point to get a single track by ID
router.get('/:id', (req, res) => {
    try {

        const trackId = req.params.id
        const statement = db.prepare(`SELECT * FROM tracks WHERE TrackId = ?;`);
        const track = statement.get([trackId]);

        // if(!data) {
        //     return res.status(404).send()
        // }
        if(!track) {
            res.status(404).send();
        }

        res.json(track);
    } catch(err) {
        console.log(err);
        res.status(500).json({message: "Error: Try again later"});
    }
})


// CREATE NEW TRACK
router.post('/', celebrate({ [Segments.BODY]: createTrackSchema }), (req, res) => {
    try {
        const { sql, values } = generateInsertStatement(req.body, "tracks");
        const queryStatement = db.prepare(sql);
        const result = queryStatement.run(values);

        res.status(201).json(result);

    } catch (err) {
        res.status(500).json({ message: "Error: Try again later" });
        console.log(err);
    }
});


// UPDATE EXISTING TRACK
router.patch('/:id', celebrate({ [Segments.BODY]: updateTrackSchema }), (req, res) => {
    try {
        const { sql, values } = generateUpdateStatement(req.body, "tracks", "TrackId", req.params.id);
        const queryStatement = db.prepare(sql);
        const { changes } = queryStatement.run(values);

        if (!changes) {
            return res.status(404).send();
        }

        res.status(204).json();

    } catch (err) {
        res.status(500).json({ message: "Error: Try again later" });
        console.log(err);
    }
});


// DELETE TRACK
router.delete('/:id', (req, res) => {
    try {
        const { sql, values } = generateDeleteStatement("tracks", "TrackId", req.params.id);
        const queryStatement = db.prepare(sql);
        const result = queryStatement.run(values);

        if (!result.changes) {
            return res.status(404).send();
        }

        res.status(204).send();

    } catch (err) {
        res.status(500).json({ message: "Error: Try again later" });
        console.log(err);
    }
});


export default router;
