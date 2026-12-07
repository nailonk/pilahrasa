import express from 'express';
import { startSession } from '../controller/StressController.js';

const router = express.Router();

router.post('/', startSession);

export default router;