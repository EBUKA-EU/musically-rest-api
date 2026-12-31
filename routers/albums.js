import { unlink } from 'node:fs/promises';
import express from 'express';
import { db } from '../utils/db.js';
import { celebrate, Segments } from 'celebrate';
import { updateAlbumSchema, createAlbumSchema } from '../utils/schemas.js';
import { generateInsertStatement, generateUpdateStatement, generateDeleteStatement } from '../utils/sqlGenerator.js';
import uploadAlbumArt from '../utils/upload.js';

const router = express.Router();


// GET a single album by ID
router.get('/:id', (req, res) => {
    try {

        const albumId = req.params.id;
        const statement = db.prepare('SELECT * FROM albums WHERE AlbumId = ?;');
        const album = statement.get([albumId]);

        if(!album) {
            return res.status(404).send();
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

        const queryStatement1 = db.prepare('SELECT * FROM albums WHERE AlbumId = ?;');
        const album = queryStatement1.get(albumId);

        if(album){
            
            const queryStatement2 = db.prepare('SELECT * FROM tracks WHERE AlbumId = ?;')
            const albumTracks = queryStatement2.all([albumId]);

            res.status(200).json(albumTracks);

            console.log(albumTracks);

        }else{
            res.status(404).send()
        }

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
router.post('/:id/albumart', uploadAlbumArt, async (req, res) => {
    let saved = false;

    try {
        const { filename } = req.file;
        const queryStatement = db.prepare("UPDATE albums SET AlbumArt = ? WHERE AlbumId = ?;");
        const { changes } = queryStatement.run(filename, req.params.id);

        if (!changes) {
            return res.status(404).send();
        }

        saved = true;
        // the upload page reads "filename"; "AlbumArt" matches the database column
        res.status(200).json({ AlbumArt: filename, filename });

    } catch (err) {
        res.status(500).json({ message: "Error: Try again later" });
        console.log(err);
    } finally {
        // don't leave files behind that no album refers to
        if (!saved) {
            await unlink(req.file.path).catch((err) => console.log(err));
        }
    }
});


export default router;
