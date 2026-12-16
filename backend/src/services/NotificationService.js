
import pool from '../config/db.js';
import { sendPushToUser } from './PushNotificationService.js';

/**
 * Membuat notifikasi in-app.
 * Push hanya dikirim jika diminta secara eksplisit.
 */
export const createNotification = async ({
  userId,
  title,
  message,
  type = 'general',
  url = '/',
  sendPush = false,
  dedupeKey = null,
}) => {
  if (!userId || !title || !message) {
    throw new Error(
      'userId, title, dan message wajib diisi.'
    );
  }

  // Simpan notifikasi dengan perlindungan unique index.
  const result = await pool.query(
    `INSERT INTO public.notifications (
      user_id,
      title,
      message,
      type,
      dedupe_key
    )
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (user_id, dedupe_key)
    WHERE dedupe_key IS NOT NULL
    DO NOTHING
    RETURNING *`,
    [userId, title, message, type, dedupeKey]
  );

  // Jika sudah ada, jangan membuat push baru.
  if (result.rowCount === 0) {
    return {
      notification: null,
      push: null,
      skipped: true,
      reason: 'duplicate',
    };
  }

  const notification = result.rows[0];

  let pushResult = null;

  if (sendPush) {
    try {
      pushResult = await sendPushToUser(userId, {
        title,
        message,
        url,
      });
    } catch (error) {
      console.error('SEND PUSH NOTIFICATION ERROR:', error);
    }
  }

  return {
    notification,
    push: pushResult,
    skipped: false,
  };
};
