
import express from 'express';

import { startSession } from '../controller/AuthController.js';
import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = express.Router();

router.post(
  '/',
  verifySupabaseToken,
  startSession
);

export default router;
