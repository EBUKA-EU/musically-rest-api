import express from 'express';
import { db } from '../utils/db.js';

const router = express.Router();

// GET ALL THEMES
router.get('/', (req, res) => {
    res.json(db.prepare('SELECT * FROM themes;').all());
});

export default router;
