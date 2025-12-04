// bring in the npm packages that will be used
import express from 'express';
import { db } from './utils/db.js';
import { errors } from 'celebrate';

//import routers
import artistRouter from './routers/artist.js';
import albumRouter from './routers/albums.js';
import trackRouter from './routers/tracks.js';
import themeRouter from './routers/themes.js';


const app = express();

// add a middleware to to capture request
// assign it to req.body
app.use(express.json());
app.use(express.urlencoded());
// make our front end files the staticc content to be served by express
app.use(express.static('_FrontendStarterFiles'));
//app.use('/albumart', express.static('_FrontendStarterFiles/albumart'));



// Define my routers
app.use('/api/artists', artistRouter);
app.use('/api/albums', albumRouter);
app.use('/api/tracks', trackRouter);
app.use('/api/themes', themeRouter);


//ENDPOINT TO ACCOMODATE THE SUBMISSION OF ARTIST SEARCH AND RETURN SEARCHED ARTIST -- CASE SENSITIVE QUERY
//ENDPOINT TO ACCOMODATE SELECTION OF MEDIA TYPES
app.get('/api/mediatypes', (req, res) => {
    try {
        const statement = db.prepare("SELECT * FROM media_types;")
        const data = statement.all();
        res.json(data);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Error fetching media types" });
    }
});


//return any validation errors
app.use(errors({statusCode: 422}));


//listen for connection and incoming requests
app.listen('3000', () => console.log("Listening on port 3000"));