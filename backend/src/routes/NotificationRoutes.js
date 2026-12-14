
import express from 'express';
import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  savePushSubscription,
  deletePushSubscription,
  testPushNotification,
} from '../controller/NotificationController.js';


import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = express.Router();

router.use(verifySupabaseToken);
router.post('/test-push', testPushNotification);

router.post('/push-subscription', savePushSubscription);
router.delete('/push-subscription', deletePushSubscription);

router.get('/unread-count', getUnreadCount);
router.get('/', getNotifications);

router.patch('/read-all', markAllNotificationsAsRead);
router.patch('/:id/read', markNotificationAsRead);

router.delete('/:id', deleteNotification);

export default router;
