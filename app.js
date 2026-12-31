// bring in the npm packages that will be used
import { fileURLToPath } from 'node:url';
import express from 'express';
import { db } from './utils/db.js';
import { errors } from 'celebrate';
import { uploadDir } from './utils/upload.js';
import { apiNotFound, errorHandler } from './utils/errorHandler.js';

//import routers
import artistRouter from './routers/artist.js';
import albumRouter from './routers/albums.js';
import trackRouter from './routers/tracks.js';
import themeRouter from './routers/themes.js';


export const app = express();

// parse JSON and form request bodies into req.body
app.use(express.json());
app.use(express.urlencoded());
// serve the front end files as static content
app.use(express.static(fileURLToPath(new URL('./_FrontendStarterFiles', import.meta.url))));
app.use('/albumart', express.static(uploadDir));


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
