import express from 'express';
import {
  startSession,
  finishSession,
  getSessionHistory,
  getTasksWithSessionAndBreaks,
} from '../controller/SessionController.js';

import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = express.Router();

router.use(verifySupabaseToken);

router.post('/', startSession);
router.patch('/:id', finishSession);
router.get('/history', getSessionHistory);
router.get('/tasks-overview', getTasksWithSessionAndBreaks);

export default router;