
import pool from '../config/db.js';
import { createNotification } from '../services/NotificationService.js';

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// ==========================================
// GET ALL NOTIFICATIONS
// ==========================================

export const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT *
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [userId]
    );

    return res.json({
      data: result.rows,
    });
  } catch (err) {
    console.error('GET NOTIFICATIONS ERROR:', err);

    return res.status(500).json({
      message: 'Gagal mengambil notifikasi',
    });
  }
};

// ==========================================
// GET UNREAD COUNT
// ==========================================

export const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT COUNT(*)::int AS unread_count
       FROM notifications
       WHERE user_id = $1
       AND is_read = FALSE`,
      [userId]
    );

    return res.json({
      unreadCount: result.rows[0].unread_count,
    });
  } catch (err) {
    console.error('GET UNREAD COUNT ERROR:', err);

    return res.status(500).json({
      message: 'Gagal menghitung notifikasi',
    });
  }
};

// ==========================================
// MARK NOTIFICATION AS READ
// ==========================================

export const markNotificationAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        message: 'Format id notifikasi tidak valid',
      });
    }

    const result = await pool.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE id = $1
       AND user_id = $2
       RETURNING *`,
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Notifikasi tidak ditemukan',
      });
    }

    return res.json({
      message: 'Notifikasi ditandai sudah dibaca',
      data: result.rows[0],
    });
  } catch (err) {
    console.error('MARK NOTIFICATION READ ERROR:', err);

    return res.status(500).json({
      message: 'Gagal memperbarui notifikasi',
    });
  }
};

// ==========================================
// MARK ALL NOTIFICATIONS AS READ
// ==========================================

export const markAllNotificationsAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE user_id = $1
       AND is_read = FALSE`,
      [userId]
    );

    return res.json({
      message: 'Semua notifikasi berhasil ditandai sudah dibaca',
      updatedCount: result.rowCount,
    });
  } catch (err) {
    console.error('MARK ALL NOTIFICATIONS READ ERROR:', err);

    return res.status(500).json({
      message: 'Gagal memperbarui notifikasi',
    });
  }
};

// ==========================================
// DELETE NOTIFICATION
// ==========================================

export const deleteNotification = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        message: 'Format id notifikasi tidak valid',
      });
    }

    const result = await pool.query(
      `DELETE FROM notifications
       WHERE id = $1
       AND user_id = $2
       RETURNING id`,
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Notifikasi tidak ditemukan',
      });
    }

    return res.json({
      message: 'Notifikasi berhasil dihapus',
    });
  } catch (err) {
    console.error('DELETE NOTIFICATION ERROR:', err);

    return res.status(500).json({
      message: 'Gagal menghapus notifikasi',
    });
  }
  
};


export const savePushSubscription = async (req, res) => {
  try {
    const userId = req.user.id;
    const { endpoint, keys } = req.body;

    if (
      typeof endpoint !== 'string' ||
      !endpoint.startsWith('https://') ||
      !keys ||
      typeof keys.p256dh !== 'string' ||
      typeof keys.auth !== 'string'
    ) {
      return res.status(400).json({
        message: 'Data push subscription tidak valid.',
      });
    }

    const result = await pool.query(
      `INSERT INTO public.push_subscriptions (
        user_id,
        endpoint,
        p256dh,
        auth
      )
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (endpoint)
      DO UPDATE SET
        user_id = EXCLUDED.user_id,
        p256dh = EXCLUDED.p256dh,
        auth = EXCLUDED.auth,
        updated_at = NOW()
      RETURNING id, user_id, created_at, updated_at`,
      [userId, endpoint, keys.p256dh, keys.auth]
    );

    return res.status(200).json({
      message: 'Push subscription berhasil disimpan.',
      data: result.rows[0],
    });
  } catch (err) {
    console.error('SAVE PUSH SUBSCRIPTION ERROR:', err);
    return res.status(500).json({
      message: 'Gagal menyimpan push subscription.',
    });
  }
};

export const deletePushSubscription = async (req, res) => {
  try {
    const userId = req.user.id;
    const { endpoint } = req.body;

    if (
      typeof endpoint !== 'string' ||
      !endpoint.startsWith('https://')
    ) {
      return res.status(400).json({
        message: 'Endpoint subscription tidak valid.',
      });
    }

    const result = await pool.query(
      `DELETE FROM public.push_subscriptions
       WHERE endpoint = $1 AND user_id = $2
       RETURNING id`,
      [endpoint, userId]
    );

    return res.json({
      message: 'Push subscription berhasil dihapus.',
      deleted: result.rowCount > 0,
    });
  } catch (err) {
    console.error('DELETE PUSH SUBSCRIPTION ERROR:', err);
    return res.status(500).json({
      message: 'Gagal menghapus push subscription.',
    });
  }
};

export const testPushNotification = async (req, res) => {
  try {
    // Endpoint percobaan hanya boleh digunakan di development
    if (process.env.NODE_ENV === 'production') {
      return res.status(404).json({
        message: 'Endpoint tidak ditemukan.',
      });
    }

    const result = await createNotification({
      userId: req.user.id,
      title: 'Notifikasi PilahRasa berhasil! 🎉',
      message:
        'Yeay! Browser kamu sudah terhubung dengan sistem notifikasi PilahRasa.',
      type: 'test',
      url: '/',
    });

    return res.status(201).json({
      message: 'Notifikasi percobaan berhasil dibuat.',
      data: result,
    });
  } catch (error) {
    console.error('TEST PUSH NOTIFICATION ERROR:', error);

    return res.status(500).json({
      message: 'Gagal membuat notifikasi percobaan.',
    });
  }
};

