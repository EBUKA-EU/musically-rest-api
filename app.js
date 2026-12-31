// bring in the npm packages that will be used
import express from 'express';
import { db } from './utils/db.js';
import { errors } from 'celebrate';
import { apiNotFound, errorHandler } from './utils/errorHandler.js';

//import routers
import artistRouter from './routers/artist.js';
import albumRouter from './routers/albums.js';
import trackRouter from './routers/tracks.js';
import themeRouter from './routers/themes.js';


const app = express();

// parse JSON and form request bodies into req.body
app.use(express.json());
app.use(express.urlencoded());
// serve the front end files as static content
app.use(express.static('_FrontendStarterFiles'));


// Define my routers
app.use('/api/artists', artistRouter);
app.use('/api/albums', albumRouter);
app.use('/api/tracks', trackRouter);
app.use('/api/themes', themeRouter);


//ENDPOINT TO ACCOMODATE SELECTION OF MEDIA TYPES
app.get('/api/mediatypes', (req, res) => {
    res.json(db.prepare('SELECT * FROM media_types;').all());
});


// unknown API routes, then validation errors, then everything else
app.use('/api', apiNotFound);
app.use(errors({statusCode: 422}));
app.use(errorHandler);


//listen for connection and incoming requests
app.listen('3000', () => console.log("Listening on port 3000"));
