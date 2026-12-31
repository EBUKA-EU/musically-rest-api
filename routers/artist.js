import express from 'express';
import { celebrate, Segments } from 'celebrate';
import { db } from '../utils/db.js';
import { createArtistSchema, updateArtistSchema } from '../utils/schemas.js';
import { generateUpdateStatement, generateInsertStatement, generateDeleteStatement } from '../utils/sqlGenerator.js';

const router = express.Router();


//SEARCH ARTIST 
router.get('/search/:term', (req, res) => {

    try {

        const searchTerm = req.params.term || '';
        const seachPattern = `%${searchTerm}%`;

        const statement = db.prepare(`SELECT * FROM artists WHERE Name LIKE ? COLLATE NOCASE;`);

        const data = statement.all(seachPattern);

        res.json(data);
    }catch(err) {
        res.status(500).json({ message: "Error: Try again later"});
        console.log(err);
    }
});



// ENDPOINT TO GET ALBUMS FOR SELECTED ARTISTS
router.get('/:id/albums', (req, res) => {
    try{

        const artistId = req.params.id;

        //define the query to get artists by id
        const queryStatement1 = db.prepare('SELECT * FROM  artists WHERE ArtistId = ?;');
        //define the data of that particular artist gotten from the id
        const artist = queryStatement1.get(artistId);

        if(!artist){
            res.status(404).send();
        }else {

            const queryStatement2 = db.prepare('SELECT * FROM albums WHERE ArtistId = ?;');
            const artistAlbums = queryStatement2.all([artistId])
            //send that data
            res.status(200).json(artistAlbums);

            //view result in the console
            console.log(artistAlbums);
        }  
    }catch(err){
        // log the error somwhere to be analysed
        res.status(500).json({ message: 'Error: Try again later'})
        console.log(err);
    }
    
});



// ENDPOINT TO GET ALL ARTISTS
router.get('/', (req, res) => {
    try{
        //define a query to interact with the database
        const queryStatement = db.prepare('SELECT * FROM artists;');
        // specify what data to retrieve
        const data = queryStatement.all();

        //send the data
        res.json(data);

        //view result in the console
        console.log(data);
    }catch(err){
        // log the error somwhere to be analysed
        res.status(500).json({ message: 'Error: Try again later'})
        console.log(err)
    }
});


//ENDPOINT TO GET ARTIST BY ID
router.get('/:id', (req, res) => {
    try{

        const artistId = req.params.id;
        const statement = db.prepare('SELECT * FROM artists WHERE ArtistId = ?;');
        const artist = statement.get([artistId]);

        if(!artist) {
            return res.status(404).send();
        }

        res.status(200).json(artist);

    }catch(err){
        // log the error somwhere to be analysed
        res.status(500).json({ message: 'Error: Try again later'})
        console.log(err)
    }
    
})



// CREATE NEW ARTIST
router.post('/', celebrate({[Segments.BODY]: createArtistSchema}), (req, res) => {
    try{

        const { sql, values } = generateInsertStatement(req.body, 'artists');

        const statement = db.prepare(sql);
        const result = statement.run(values);

        res.status(201).json(result);

    } catch(err) {

        res.status(500).json({ message: "Error: Try again later"});
        console.log(err);
    }
});



// UPDATE EXISTING ARTISTS
router.patch('/:id', celebrate({[Segments.BODY]: updateArtistSchema}), (req, res) => {

    try{

        const { sql, values } = generateUpdateStatement(req.body, 'artists', 'ArtistId', req.params.id);

        const statement = db.prepare(sql);
        const { changes } = statement.run(values);

        if(!changes) {
            res.status(404).send();
        }else{
            res.status(204).send();
        }

    }catch(err) {
        res.status(500).json({ message: "Error: Try again later"});
        console.log(err);
    }
});


// DELETE ARTIST
router.delete('/:id', (req, res) => {

    try{

        const {sql, values} = generateDeleteStatement('artists', 'ArtistId', req.params.id);

        const statement = db.prepare(sql);
        const result = statement.run(values);

        if(!result.changes) {
            return res.status(404).send();
        }

        return res.status(204).send();

    }catch(err){
        res.status(500).json({ message: "Error: Try again later"});
        console.log(err);
    }
});



export default router;