import express from 'express';
import { startSession } from '../controller/TaskController.js';

const router = express.Router();

router.post('/', startSession);

export default router;