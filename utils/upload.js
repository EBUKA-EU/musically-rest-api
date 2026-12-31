import { fileURLToPath } from "node:url";
import multer from "multer";
import Randomstring from "randomstring";

// UPLOAD_DIR lets the tests write somewhere other than the frontend folder
export const uploadDir = process.env.UPLOAD_DIR
    || fileURLToPath(new URL('../_FrontendStarterFiles/albumart', import.meta.url));

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

// The extension comes from this list, never from the client's filename,
// so an upload can only ever be served back as an image.
const EXTENSIONS = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif'
};

function uploadError(status, message) {
    return Object.assign(new Error(message), { status });
}

const upload = multer({
    storage: multer.diskStorage({
        destination: uploadDir,
        filename(req, file, callback) {
            callback(null, `${Randomstring.generate(16)}${EXTENSIONS[file.mimetype]}`);
        }
    }),
    limits: { fileSize: MAX_FILE_SIZE, files: 1 },
    fileFilter(req, file, callback) {
        if (Object.hasOwn(EXTENSIONS, file.mimetype)) {
            return callback(null, true);
        }
        callback(uploadError(415, "Album art must be a JPEG, PNG or GIF image"));
    }
}).single("albumart");


// Accept a single image in the "albumart" field, reporting bad uploads as client errors
export default function uploadAlbumArt(req, res, next) {
    upload(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            err.status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
        }
        if (err) {
            return next(err);
        }
        if (!req.file) {
            return next(uploadError(400, "No album art file was uploaded"));
        }
        next();
    });
}
