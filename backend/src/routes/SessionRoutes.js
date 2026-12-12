import express from 'express';
import {
  startSession,
  getActiveSession,
  finishSession,
  getSessionHistory,
  getTasksWithSessionAndBreaks,
} from '../controller/SessionController.js';

import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = express.Router();

router.use(verifySupabaseToken);


// Sesuaikan '/active' atau '/session/active' dengan prefix mount router di app.js
router.get('/active', getActiveSession);
router.post('/', startSession);
router.patch('/:id', finishSession);
router.get('/history', getSessionHistory);
router.get('/tasks-overview', getTasksWithSessionAndBreaks);

export default router;