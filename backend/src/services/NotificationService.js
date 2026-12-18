import pool from '../config/db.js';

/**
 * Membuat identitas unik pengingat deadline.
 * Identitas berubah jika deadline tugas berubah.
 */
export const createDeadlineDedupeKey = (taskId, deadline) => {
  if (!taskId || !deadline) {
    throw new Error('Task ID dan deadline wajib diisi.');
  }

  const timestamp = new Date(deadline).toISOString();

  return `deadline:${taskId}:${timestamp}`;
};

export const canCreateNotification = async ({
  userId,
  title,
  message,
  type = 'general',
  dedupeKey = null,
  cooldownMinutes = 60,
}) => {
  if (!userId || !title || !message) {
    throw new Error('Data pemeriksaan notifikasi tidak lengkap.');
  }

  const cooldown = Math.max(
    1,
    Math.min(Number(cooldownMinutes) || 60, 1440 * 30)
  );

  const result = await pool.query(
    `SELECT id
     FROM public.notifications
     WHERE user_id = $1
       AND (
         (
           $2::text IS NOT NULL
           AND dedupe_key = $2
         )
         OR
         (
           dedupe_key IS NULL
           AND title = $3
           AND message = $4
           AND type = $5
           AND created_at >= NOW() - ($6 * INTERVAL '1 minute')
         )
       )
     LIMIT 1`,
    [userId, dedupeKey, title, message, type, cooldown]
  );

  return {
    allowed: result.rowCount === 0,
    reason: result.rowCount > 0 ? 'duplicate' : null,
  };
};

/**
 * Membuat notifikasi in-app saja (push ke HP/browser dimatikan).
 */
export const createNotification = async ({
  userId,
  title,
  message,
  type = 'general',
  dedupeKey = null,
}) => {
  if (!userId || !title || !message) {
    throw new Error(
      'userId, title, dan message wajib diisi.'
    );
  }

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

  if (result.rowCount === 0) {
    return {
      notification: null,
      push: null,
      skipped: true,
      reason: 'duplicate',
    };
  }

  return {
    notification: result.rows[0],
    push: null,
    skipped: false,
  };
};