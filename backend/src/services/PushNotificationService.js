
import { createRequire } from 'node:module';
import pool from '../config/db.js';

const require = createRequire(import.meta.url);
const webpush = require('web-push');

// Konfigurasi VAPID
const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT;

if (!publicKey || !privateKey || !subject) {
  throw new Error(
    'Konfigurasi VAPID belum lengkap. Periksa backend/.env'
  );
}

// Konfigurasi Web Push
webpush.setVapidDetails(
  subject,
  publicKey,
  privateKey
);

/**
 * Mengirim Push Notification kepada seluruh browser
 * yang terdaftar milik satu pengguna.
 *
 * @param {string} userId
 * @param {{title: string, message: string, url?: string}} payload
 */
export const sendPushToUser = async (userId, payload) => {
  try {
    // Ambil subscription khusus pengguna tersebut
    const result = await pool.query(
      `SELECT id, endpoint, p256dh, auth
       FROM public.push_subscriptions
       WHERE user_id = $1`,
      [userId]
    );

    const subscriptions = result.rows;

    if (subscriptions.length === 0) {
      return {
        sent: 0,
        failed: 0,
        message: 'Pengguna belum memiliki push subscription.',
      };
    }

    const results = await Promise.allSettled(
      subscriptions.map(async (item) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: item.endpoint,
              keys: {
                p256dh: item.p256dh,
                auth: item.auth,
              },
            },
            JSON.stringify({
              title: payload.title,
              message: payload.message,
              url: payload.url || '/',
            })
          );

          return { success: true };
        } catch (error) {
          // Hapus subscription yang sudah tidak berlaku
          if (error.statusCode === 404 || error.statusCode === 410) {
            await pool.query(
              `DELETE FROM public.push_subscriptions
               WHERE id = $1 AND user_id = $2`,
              [item.id, userId]
            );
          }

          throw error;
        }
      })
    );

    const sent = results.filter(
      (item) => item.status === 'fulfilled'
    ).length;

    const failed = results.length - sent;

    if (failed > 0) {
      console.warn(
        `Push notification: ${failed} pengiriman gagal.`
      );
    }

    return {
      sent,
      failed,
      message: 'Proses pengiriman push notification selesai.',
    };
  } catch (error) {
    console.error('SEND PUSH NOTIFICATION ERROR:', error);

    return {
      sent: 0,
      failed: 1,
      message: 'Gagal memproses pengiriman push notification.',
    };
  }
};
