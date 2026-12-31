import { app } from './app.js';

const port = process.env.PORT || 3000;

//listen for connection and incoming requests
app.listen(port, (err) => {
    if (err) {
        throw err;
    }
    console.log(`Listening on port ${port}`);
});
