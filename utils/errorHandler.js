// Respond with JSON when no API route matched
export function apiNotFound(req, res) {
    res.status(404).json({ message: "Endpoint not found" });
}


// Turn anything thrown by a route into a JSON response.
// Express recognises error handlers by their four parameters.
export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    // The request pointed at an artist, album, media type or genre that doesn't exist.
    // Uses the same shape as validation errors so the frontend can display it.
    if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
        const message = "A referenced record does not exist";
        return res.status(422).json({ message, validation: { body: { message } } });
    }

    // Client errors raised by Express, body parsing or uploads
    if (err.status >= 400 && err.status < 500) {
        return res.status(err.status).json({ message: err.message });
    }

    console.error(err);
    res.status(500).json({ message: "Error: Try again later" });
}
