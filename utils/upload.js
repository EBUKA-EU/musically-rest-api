import multer from "multer";
import Randomstring from "randomstring";

//configure malware to behave as needed
const storage = multer.diskStorage({
    destination: './_FrontendStarterFiles/albumart',
    filename(req, file, callback) {
        const filename = `${Randomstring.generate(10)}_${file.originalname}`;
        callback(null, filename);
    }
});

const upload = multer({
    storage: storage
});


export default upload;