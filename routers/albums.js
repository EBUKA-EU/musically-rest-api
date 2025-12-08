import express from 'express';
import { db } from '../utils/db.js';
import { celebrate, Segments } from 'celebrate';
import { updateAlbumSchema, createAlbumSchema } from '../utils/schemas.js';
import { generateInsertStatement, generateUpdateStatement, generateDeleteStatement } from '../utils/sqlGenerator.js';
import upload from '../utils/upload.js';

const router = express.Router();


// GET a single album by ID
router.get('/:id', (req, res) => {
    try {

        const albumId = req.params.id;
        const statement = db.prepare('SELECT * FROM albums WHERE AlbumId = ?;');
        const album = statement.get([albumId]);

        // if (album.length() < 0) {
        //     return res.status(404).send();
        // }
        if(!album) {
            res.status(404).send();
        }

        res.status(200).json(album);
        console.log(album);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Error: Try again later" });
    }
});




// GET TRACKS FOR SPECIFIC ALBUM
router.get('/:id/tracks', (req, res) => {
    try {
        const albumId = req.params.id;
        const queryStatement = db.prepare("SELECT * FROM tracks WHERE AlbumId = ?;");
        const albumTracks = queryStatement.all([albumId]);

        // if (data.length === 0) {
        //     return res.json();
        // }
        if(!albumTracks){
            res.status(404).send();
        }else{
            res.status(200).json(albumTracks);
        }
        console.log(albumTracks);

    } catch (err) {
        res.status(500).json({ message: "Error: Try again later" });
        console.log(err);
    }
});


// CREATE NEW ALBUM
router.post('/', celebrate({ [Segments.BODY]: createAlbumSchema }), (req, res) => {
    try {
        const { sql, values } = generateInsertStatement(req.body, "albums");
        const queryStatement = db.prepare(sql);
        const result = queryStatement.run(values);

        res.status(201).json(result);  

    } catch (err) {
        res.status(500).json({ message: "Error: Try again later" });
        console.log(err);
    }
});


// UPDATE EXISTING ALBUM
router.patch('/:id', celebrate({ [Segments.BODY]: updateAlbumSchema }), (req, res) => {
    try {
        const { sql, values } = generateUpdateStatement(req.body, "albums", "AlbumId", req.params.id);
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


// DELETE ALBUM
router.delete('/:id', (req, res) => {
    try {
        const { sql, values } = generateDeleteStatement("albums", "AlbumId", req.params.id);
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


// UPLOAD ALBUM ART
router.post('/:id/albumart', upload.single("albumart"), (req, res) => {
    try {
        const filename = req.file.filename;

        const queryStatement = db.prepare(
            "UPDATE albums SET AlbumArt = ? WHERE AlbumId = ?;"
        );

        const result = queryStatement.run(filename, req.params.id);

        if (!result.changes) {
            return res.status(404).send();
        }

        res.status(200).json({ AlbumArt: filename });

    } catch (err) {
        res.status(500).json({ message: "Error: Try again later" });
        console.log(err);
    }
});




export default router;