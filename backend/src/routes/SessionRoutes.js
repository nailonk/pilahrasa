import express from 'express';
import {
  startSession,
<<<<<<< HEAD
=======
  getActiveSession,
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
  finishSession,
  getSessionHistory,
  getTasksWithSessionAndBreaks,
} from '../controller/SessionController.js';

import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = express.Router();

router.use(verifySupabaseToken);

<<<<<<< HEAD
=======
// Sesuaikan '/active' atau '/session/active' dengan prefix mount router di app.js
router.get('/active', getActiveSession);
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
router.post('/', startSession);
router.patch('/:id', finishSession);
router.get('/history', getSessionHistory);
router.get('/tasks-overview', getTasksWithSessionAndBreaks);

export default router;