
import express from 'express';
import { startSession } from '../controller/StressController.js';
import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = express.Router();

router.use(verifySupabaseToken);

router.post('/', startSession);

export default router;
