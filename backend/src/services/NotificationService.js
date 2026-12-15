
import pool from '../config/db.js';
import { sendPushToUser } from './PushNotificationService.js';

/**
 * Membuat notifikasi, menyimpannya ke database,
 * lalu mengirim browser push kepada pengguna.
 */
export const createNotification = async ({
  userId,
  title,
  message,
  type = 'general',
  url = '/',
}) => {
  if (!userId || !title || !message) {
    throw new Error(
      'userId, title, dan message wajib diisi.'
    );
  }

  // Simpan notifikasi ke database
  const result = await pool.query(
    `INSERT INTO public.notifications (
      user_id,
      title,
      message,
      type
    )
    VALUES ($1, $2, $3, $4)
    RETURNING *`,
    [userId, title, message, type]
  );

  const notification = result.rows[0];

  // Kirim push tanpa membatalkan penyimpanan
  // jika pengiriman browser mengalami kegagalan.
  const pushResult = await sendPushToUser(userId, {
    title,
    message,
    url,
  });

  return {
    notification,
    push: pushResult,
  };
};
