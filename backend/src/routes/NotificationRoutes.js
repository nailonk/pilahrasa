
import express from 'express';

import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
  createPomodoroNotification,
} from '../controller/NotificationController.js';

import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = express.Router();

router.use(verifySupabaseToken);
router.post('/pomodoro-event', createPomodoroNotification);
router.get('/unread-count', getUnreadCount);
router.get('/', getNotifications);
router.patch('/read-all', markAllNotificationsAsRead);
router.patch('/:id/read', markNotificationAsRead);
router.delete('/delete-all', deleteAllNotifications);
router.delete('/:id', deleteNotification);

export default router;
