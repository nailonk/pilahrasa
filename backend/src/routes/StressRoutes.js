
import { Router } from 'express';

import {
  getTaskStats,
  getProductivitySummary,
  getTaskCompletionDonut,
  getWeeklyTaskChart,
  getFocusChart,
  getProductivityChart,
  startSession,
  createStressLog,
} from '../controller/StressController.js';

import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = Router();

router.use(verifySupabaseToken);

router.get('/task-stats', getTaskStats);
router.get('/summary', getProductivitySummary);
router.get('/task-completion', getTaskCompletionDonut);
router.get('/weekly-chart', getWeeklyTaskChart);
router.get('/focus-chart', getFocusChart);
router.get('/productivity-chart', getProductivityChart);

router.post('/session/start', startSession);
router.post('/logs', createStressLog);

export default router;
