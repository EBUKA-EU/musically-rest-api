// bring in the npm packages that will be used
import express from 'express';
import { errors } from 'celebrate';

//import routers
import artistRouter from './routers/artist.js';
import albumRouter from './routers/albums.js';
import trackRouter from './routers/tracks.js';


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


//ENDPOINT TO ACCOMODATE THE SUBMISSION OF ARTIST SEARCH AND RETURN SEARCHED ARTIST -- CASE SENSITIVE QUERY
//ENDPOINT TO ACCOMODATE THE SELECTION OF THEMES BY USERS


//return any validation errors
app.use(errors({statusCode: 422}));


//listen for connection and incoming requests
app.listen('3000', () => console.log("Listening on port 3000"));