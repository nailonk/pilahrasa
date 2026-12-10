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

router.post('/sessions', startSession);
router.patch('/sessions/:id', finishSession);
router.get('/sessions/history', getSessionHistory);
router.get('/sessions/tasks-overview', getTasksWithSessionAndBreaks);

export default router;