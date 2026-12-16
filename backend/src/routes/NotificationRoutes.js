
import express from 'express';

import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
  savePushSubscription,
  deletePushSubscription,
  testPushNotification,
  createPomodoroNotification,
} from '../controller/NotificationController.js';

import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = express.Router();

// Semua endpoint wajib menggunakan autentikasi
router.use(verifySupabaseToken);

// TEST DAN POMODORO
router.post('/test-push', testPushNotification);
router.post('/pomodoro-event', createPomodoroNotification);

// PUSH SUBSCRIPTION
router.post('/push-subscription', savePushSubscription);
router.delete('/push-subscription', deletePushSubscription);

// NOTIFICATION DATA
router.get('/unread-count', getUnreadCount);
router.get('/', getNotifications);

// MARK AS READ
router.patch('/read-all', markAllNotificationsAsRead);
router.patch('/:id/read', markNotificationAsRead);

// DELETE
// Route khusus HARUS diletakkan sebelum route dinamis :id
router.delete('/delete-all', deleteAllNotifications);
router.delete('/:id', deleteNotification);

export default router;
