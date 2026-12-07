import express from 'express';
import { startSession } from '../controller/SessionController.js';

const router = express.Router();

router.post('/', startSession);

export default router;