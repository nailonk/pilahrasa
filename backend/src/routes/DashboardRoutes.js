import { Router } from 'express';
import {
  getDashboardSummary,
  toggleDashboardTask,
  getDashboardTaskList,
  toggleDashboardTaskList,
  getDashboardCalendar,
} from '../controller/DashboardController.js';
import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = Router();

router.use(verifySupabaseToken);
router.get('/', getDashboardSummary);
router.get('/calendar', getDashboardCalendar);
router.patch('/tasks/:id/toggle', toggleDashboardTask);
router.get('/task-list', getDashboardTaskList);
router.patch('/task-list/:id/toggle', toggleDashboardTaskList);

export default router;