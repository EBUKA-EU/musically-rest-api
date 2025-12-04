import express from 'express';
import { db } from '../utils/db.js';

const router = express.Router();

router.get('/', (req, res) => {
    try {
        const statement = db.prepare('SELECT * FROM themes;');
        const data = statement.all();

        res.json(data);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Error: Try again later" });
    }
});

export default router;
