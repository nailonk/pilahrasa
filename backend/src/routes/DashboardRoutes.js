import { Router } from 'express';
import {
  getDashboardSummary,
  toggleDashboardTask,
  getDashboardTaskList,
  toggleDashboardTaskList,
} from '../controller/DashboardController.js';
// Ganti atau hapus middleware auth sesuai implementasi autentikasi proyekmu
import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = Router();

router.use(verifySupabaseToken);

// Ringkasan dashboard (statistik, recentTasks, upcomingTasks)
router.get('/', getDashboardSummary);

// Toggle tugas dari ringkasan dashboard
router.patch('/tasks/:id/toggle', toggleDashboardTask);

// Khusus widget TaskList di dashboard (maksimal 4 tugas)
router.get('/task-list', getDashboardTaskList);
router.patch('/task-list/:id/toggle', toggleDashboardTaskList);

export default router;
