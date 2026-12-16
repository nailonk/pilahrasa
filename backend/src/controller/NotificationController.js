
import pool from '../config/db.js';
import { createNotification } from '../services/NotificationService.js';

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// ==========================================
// GET ALL NOTIFICATIONS
// ==========================================

export const getNotifications = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: 'Pengguna belum terautentikasi.',
      });
    }

    const result = await pool.query(
      `SELECT *
       FROM public.notifications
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
      message: 'Gagal mengambil notifikasi.',
    });
  }
};

// ==========================================
// GET UNREAD COUNT
// ==========================================

export const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: 'Pengguna belum terautentikasi.',
      });
    }

    const result = await pool.query(
      `SELECT COUNT(*)::int AS unread_count
       FROM public.notifications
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
      message: 'Gagal menghitung notifikasi.',
    });
  }
};

// ==========================================
// MARK NOTIFICATION AS READ
// ==========================================

export const markNotificationAsRead = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        message: 'Pengguna belum terautentikasi.',
      });
    }

    if (!uuidRegex.test(id || '')) {
      return res.status(400).json({
        message: 'Format ID notifikasi tidak valid.',
      });
    }

    const result = await pool.query(
      `UPDATE public.notifications
       SET is_read = TRUE
       WHERE id = $1
       AND user_id = $2
       RETURNING *`,
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Notifikasi tidak ditemukan.',
      });
    }

    return res.json({
      message: 'Notifikasi berhasil ditandai sudah dibaca.',
      data: result.rows[0],
    });
  } catch (err) {
    console.error('MARK NOTIFICATION READ ERROR:', err);

    return res.status(500).json({
      message: 'Gagal memperbarui notifikasi.',
    });
  }
};

// ==========================================
// MARK ALL NOTIFICATIONS AS READ
// ==========================================

export const markAllNotificationsAsRead = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: 'Pengguna belum terautentikasi.',
      });
    }

    const result = await pool.query(
      `UPDATE public.notifications
       SET is_read = TRUE
       WHERE user_id = $1
       AND is_read = FALSE`,
      [userId]
    );

    return res.json({
      message: 'Semua notifikasi berhasil ditandai sudah dibaca.',
      updatedCount: result.rowCount,
    });
  } catch (err) {
    console.error('MARK ALL NOTIFICATIONS READ ERROR:', err);

    return res.status(500).json({
      message: 'Gagal memperbarui notifikasi.',
    });
  }
};

// ==========================================
// DELETE ONE NOTIFICATION
// ==========================================

export const deleteNotification = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        message: 'Pengguna belum terautentikasi.',
      });
    }

    if (!uuidRegex.test(id || '')) {
      return res.status(400).json({
        message: 'Format ID notifikasi tidak valid.',
      });
    }

    const result = await pool.query(
      `DELETE FROM public.notifications
       WHERE id = $1
       AND user_id = $2
       RETURNING id`,
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Notifikasi tidak ditemukan.',
      });
    }

    return res.json({
      message: 'Notifikasi berhasil dihapus.',
    });
  } catch (err) {
    console.error('DELETE NOTIFICATION ERROR:', err);

    return res.status(500).json({
      message: 'Gagal menghapus notifikasi.',
    });
  }
};

// ==========================================
// DELETE ALL NOTIFICATIONS
// ==========================================

export const deleteAllNotifications = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: 'Pengguna belum terautentikasi.',
      });
    }

    const result = await pool.query(
      `DELETE FROM public.notifications
       WHERE user_id = $1
       RETURNING id`,
      [userId]
    );

    console.log(
      `DELETE ALL NOTIFICATIONS: ${result.rowCount} notifikasi dihapus untuk user ${userId}.`
    );

    return res.status(200).json({
      message: 'Semua notifikasi berhasil dihapus.',
      deletedCount: result.rowCount,
    });
  } catch (err) {
    console.error('DELETE ALL NOTIFICATIONS ERROR:', err);

    return res.status(500).json({
      message: 'Gagal menghapus semua notifikasi.',
    });
  }
};

// ==========================================
// SAVE PUSH SUBSCRIPTION
// ==========================================

export const savePushSubscription = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { endpoint, keys } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: 'Pengguna belum terautentikasi.',
      });
    }

    if (
      typeof endpoint !== 'string' ||
      !endpoint.startsWith('https://') ||
      !keys ||
      typeof keys.p256dh !== 'string' ||
      !keys.p256dh.trim() ||
      typeof keys.auth !== 'string' ||
      !keys.auth.trim()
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
      [
        userId,
        endpoint,
        keys.p256dh,
        keys.auth,
      ]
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

// ==========================================
// DELETE PUSH SUBSCRIPTION
// ==========================================

export const deletePushSubscription = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { endpoint } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: 'Pengguna belum terautentikasi.',
      });
    }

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
       WHERE endpoint = $1
       AND user_id = $2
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

// ==========================================
// TEST PUSH NOTIFICATION
// ==========================================

export const testPushNotification = async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(404).json({
        message: 'Endpoint tidak ditemukan.',
      });
    }

    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: 'Pengguna belum terautentikasi.',
      });
    }

    const result = await createNotification({
      userId,
      title: 'Notifikasi PilahRasa berhasil! 🎉',
      message:
        'Yeay! Browser kamu sudah terhubung dengan sistem notifikasi PilahRasa.',
      type: 'test',
      url: '/',
      sendPush: true,
    });

    return res.status(201).json({
      message: 'Proses pengujian notifikasi selesai.',
      data: result,
    });
  } catch (error) {
    console.error('TEST PUSH NOTIFICATION ERROR:', error);

    return res.status(500).json({
      message: 'Gagal membuat notifikasi percobaan.',
    });
  }
};

// ==========================================
// POMODORO NOTIFICATION
// ==========================================

export const createPomodoroNotification = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: 'Pengguna belum terautentikasi.',
      });
    }

    const {
      session_id,
      event,
      segment_index,
      duration_minutes,
    } = req.body;

    const allowedEvents = [
      'short_break',
      'focus_resumed',
      'long_break',
    ];

    if (!uuidRegex.test(session_id || '')) {
      return res.status(400).json({
        message: 'Format session_id tidak valid.',
      });
    }

    if (!allowedEvents.includes(event)) {
      return res.status(400).json({
        message: 'Jenis kejadian Pomodoro tidak valid.',
      });
    }

    if (
      !Number.isInteger(segment_index) ||
      segment_index < 0 ||
      segment_index > 50
    ) {
      return res.status(400).json({
        message: 'Indeks segmen tidak valid.',
      });
    }

    if (
      !Number.isInteger(duration_minutes) ||
      duration_minutes < 1 ||
      duration_minutes > 60
    ) {
      return res.status(400).json({
        message: 'Durasi segmen tidak valid.',
      });
    }

    // Pastikan sesi fokus milik pengguna yang login
    const sessionResult = await pool.query(
      `SELECT
        s.id,
        s.session_type,
        t.title AS task_title
       FROM public.focus_sessions s
       LEFT JOIN public.tasks t ON t.id = s.task_id
       WHERE s.id = $1
       AND s.user_id = $2
       AND s.session_type = 'focus'`,
      [session_id, userId]
    );

    if (sessionResult.rowCount === 0) {
      return res.status(404).json({
        message: 'Sesi fokus tidak ditemukan.',
      });
    }

    const taskTitle =
      sessionResult.rows[0].task_title || 'tugasmu';

    let title;
    let message;

    if (event === 'short_break') {
      title = 'Waktunya istirahat sebentar! ☕';
      message = `Kamu sudah fokus dengan "${taskTitle}". Yuk, istirahat ${duration_minutes} menit sebelum melanjutkan.`;
    } else if (event === 'focus_resumed') {
      title = 'Yuk, kembali fokus! ✨';
      message = `Waktu istirahat selesai. Lanjutkan "${taskTitle}" pelan-pelan, kamu pasti bisa!`;
    } else {
      title = 'Saatnya istirahat panjang! 🌿';
      message = `Kerja bagus! Kamu sudah menyelesaikan sesi fokus "${taskTitle}". Nikmati istirahat ${duration_minutes} menit.`;
    }

    const dedupeKey =
      `pomodoro:${session_id}:${event}:${segment_index}`;

    const result = await createNotification({
      userId,
      title,
      message,
      type: 'pomodoro',
      url: '/',
      sendPush: false,
      dedupeKey,
    });

    if (result.skipped) {
      return res.status(200).json({
        message: 'Notifikasi fase ini sudah pernah dibuat.',
        duplicate: true,
      });
    }

    return res.status(201).json({
      message: 'Notifikasi Pomodoro berhasil dibuat.',
      data: result.notification,
    });
  } catch (error) {
    console.error('POMODORO NOTIFICATION ERROR:', error);

    return res.status(500).json({
      message: 'Gagal membuat notifikasi Pomodoro.',
    });
  }
};
