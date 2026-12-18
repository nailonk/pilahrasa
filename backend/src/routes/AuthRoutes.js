
import express from 'express';

import { validate, sessionUserSchema } from '../validator/AuthValidator.js';
import { startSession } from '../controller/AuthController.js';
import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = express.Router();

router.post(
  '/',
  verifySupabaseToken,
  validate(sessionUserSchema, 'user'),
  startSession
);

export default router;
