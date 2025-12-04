// bring in the npm packages that will be used
import express from 'express';
import Database from 'better-sqlite3';
import multer from 'multer';
import Randomstring from 'randomstring';

//configure multer to behave as intended
const storage = multer.diskStorage({
    destination: './_FrontendStarterFiles/albumart',
    filename(req, file, callback) {
        const filename = `${Randomstring.generate(10)}_${file.originalname}`;
        callback(null, filename);
    }
});


const upload = multer({storage: storage});

// set up my app(to use express) and database(to use chinook);
const app = express();
const db = new Database('./Database/chinook.sqlite', {fileMustExist: true});


// add a middleware to to capture request
// assign it to req.body
app.use(express.json());
app.use(express.urlencoded());
// make our front end files the staticc content to be served by express
app.use(express.static('_FrontendStarterFiles'));


// ENDPOINT TO GET ALL ARTISTS
app.get('/api/artists', (req, res) => {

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


// ENDPOINT TO GET ALBUMS FOR SELECTED ARTISTS
app.get('/api/artists/:id/albums', (req, res) => {
    try{
        //define the query to get artists by id
        const queryStatement = db.prepare('SELECT * FROM  albums WHERE ArtistId = ?;');
        //define the data of that particular artist gotten from the id
        const data = queryStatement.all([req.params.id]);

        //handle the return of the data query
        if(!data || data.length === 0) {
            return res.status(404).send();
        }

        //send that data
        res.json(data);

        //view result in the console
        console.log(data);
    }catch(err){
        // log the error somwhere to be analysed
        res.status(500).json({ message: 'Error: Try again later'})
        console.log(err);
    }
    
});

// CREATE NEW ARTIST
//UPDATE EXISTING ARTIST 
//DELETE EXISTING ARTIST -- DB CASCADE DELETE(ARTIST DELETE => ALL ALBUMS AND TRACKS DELETE)

//CREATE NEW ALBUM
//UPDATE EXISTING ALBUMS
//DELETE EXISTING ALBUM -- DB CASCADE DELETE(ALBUM DELETE => ALL TRACKS DELETE)

//CREATE NEW TRACKS
//UPDATE EXISTING TRACKS
//DELETE TRACKS

//ENDPOINT TO ACCOMODATE THE SUBMISSION OF ARTIST SEARCH AND RETURN SEARCHED ARTIST -- CASE SENSITIVE QUERY
//ENDPOINT TO ACCOMODATE THE SELECTION OF THEMES BY USERS

// ENPOINT TO GET TRACKS IN ALBUMS
app.get('/api/albums/:id/tracks', (req, res) => {
    try{
        const queryStatement = db.prepare("SELECT * FROM tracks WHERE AlbumId = ?;");
        const id = req.params.id;

        const data = queryStatement.all([id]);

        res.json(data);

    }catch(err){
        // log the error somwhere to be analysed
        res.status(500).json({ message: 'Error: Try again later'})
        console.log(err);
    }
    
});


// ENDPOINT TO ACCOMODATE THE UPLOAD OF albumart for a particular Album;
app.post('/api/albums/:id/albumart', upload.single('albumart'), (req, res) => {
    try{
        const albumId = req.params.id;
        const filename = req.file.filename;
        // UPDATE Albumart for a particular Album
        const queryStatement = db.prepare("UPDATE albums SET AlbumArt = ? WHERE AlbumId = ?;");
        const data = queryStatement.run(filename, albumId);

        if (!data.changes) {
            res.status(404).send();
        }

        res.status(200).json(data);

        console.log(data);
    }catch(err){
        // log the error somwhere to be analysed
        res.status(500).json({ message: 'Error: Try again later'})
        console.log(err);
    }
});





//listen for connection and incoming requests
app.listen('3000', () => console.log("Listening on port 3000"));