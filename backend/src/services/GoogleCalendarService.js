
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from 'crypto';

import { google } from 'googleapis';
import pool from '../config/db.js';
import { createOAuth2Client } from '../config/google.js';

// ==========================================
// ENCRYPTION CONFIG
// ==========================================

const encryptionKey = Buffer.from(
  process.env.CALENDAR_TOKEN_ENCRYPTION_KEY || '',
  'hex'
);

if (encryptionKey.length !== 32) {
  throw new Error(
    'CALENDAR_TOKEN_ENCRYPTION_KEY harus berupa 64 karakter hex.'
  );
}

// ==========================================
// DECRYPT TOKEN
// ==========================================

const decryptToken = (encryptedToken) => {
  if (!encryptedToken) return null;

  const parts = encryptedToken.split(':');

  if (parts.length !== 3) {
    throw new Error('Format token terenkripsi tidak valid.');
  }

  const [ivHex, authTagHex, encryptedText] = parts;

  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');

  if (
    iv.length !== 12 ||
    authTag.length !== 16 ||
    !encryptedText
  ) {
    throw new Error('Data enkripsi token tidak valid.');
  }

  const decipher = createDecipheriv(
    'aes-256-gcm',
    encryptionKey,
    iv
  );

  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedText, 'hex')),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
};

// ==========================================
// ENCRYPT TOKEN
// ==========================================

const encryptToken = (token) => {
  if (!token) return null;

  const iv = randomBytes(12);

  const cipher = createCipheriv(
    'aes-256-gcm',
    encryptionKey,
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(token, 'utf8'),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString('hex'),
    authTag.toString('hex'),
    encrypted.toString('hex'),
  ].join(':');
};

// ==========================================
// GET GOOGLE CALENDAR CLIENT
// ==========================================

export const getGoogleCalendarClient = async (userId) => {
  const result = await pool.query(
    `SELECT
      google_access_token,
      google_refresh_token,
      google_token_expires_at,
      calendar_sync_enabled
    FROM public.users
    WHERE id = $1`,
    [userId]
  );

  if (result.rows.length === 0) {
    throw new Error('User tidak ditemukan.');
  }

  const user = result.rows[0];

  if (!user.calendar_sync_enabled) {
    throw new Error('Google Calendar belum terhubung.');
  }

  if (!user.google_refresh_token) {
    throw new Error('Google refresh token tidak tersedia.');
  }

  const accessToken = decryptToken(
    user.google_access_token
  );

  const refreshToken = decryptToken(
    user.google_refresh_token
  );

  const auth = createOAuth2Client();

  auth.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
    expiry_date: user.google_token_expires_at
      ? new Date(user.google_token_expires_at).getTime()
      : undefined,
  });

  // Simpan token terbaru ketika Google memperbaruinya.
  auth.on('tokens', async (tokens) => {
    try {
      const encryptedAccessToken = tokens.access_token
        ? encryptToken(tokens.access_token)
        : null;

      const encryptedRefreshToken = tokens.refresh_token
        ? encryptToken(tokens.refresh_token)
        : null;

      const expiryDate = tokens.expiry_date
        ? new Date(tokens.expiry_date)
        : null;

      await pool.query(
        `UPDATE public.users
         SET
           google_access_token = COALESCE($2, google_access_token),
           google_refresh_token = COALESCE($3, google_refresh_token),
           google_token_expires_at = COALESCE($4, google_token_expires_at)
         WHERE id = $1`,
        [
          userId,
          encryptedAccessToken,
          encryptedRefreshToken,
          expiryDate,
        ]
      );
    } catch (error) {
      console.error(
        'Gagal menyimpan token Google terbaru:',
        error.message
      );
    }
  });

  return google.calendar({
    version: 'v3',
    auth,
  });
};

// ==========================================
// TEST GOOGLE CALENDAR CONNECTION
// ==========================================

export const testGoogleCalendarConnection = async (userId) => {
  const calendar = await getGoogleCalendarClient(userId);

  const response = await calendar.events.list({
    calendarId: 'primary',
    maxResults: 1,
  });

  return {
    success: true,
    eventCount: response.data.items?.length || 0,
  };
};

// ==========================================
// CALENDAR SYNC HELPER
// ==========================================

const updateSyncStatus = async (
  taskId,
  userId,
  status,
  eventId = null,
  errorMessage = null
) => {
  await pool.query(
    `UPDATE tasks
     SET
       calendar_sync_status = $3,
       google_event_id = COALESCE($4, google_event_id),
       calendar_sync_error = $5,
       calendar_synced_at = CASE
         WHEN $3 = 'synced' THEN NOW()
         ELSE calendar_synced_at
       END,
       updated_at = NOW()
     WHERE id = $1 AND user_id = $2`,
    [taskId, userId, status, eventId, errorMessage]
  );
};

// ==========================================
// BUILD GOOGLE CALENDAR EVENT
// ==========================================

const buildCalendarEvent = (task) => {
  if (!task.deadline) {
    return null;
  }

  const endDate = new Date(task.deadline);

  if (Number.isNaN(endDate.getTime())) {
    throw new Error('Deadline task tidak valid.');
  }

  // duration_task menggunakan satuan menit.
  // Jika durasi belum diisi, gunakan 30 menit.
  const duration = Number(task.duration_task) > 0
    ? Number(task.duration_task)
    : 30;

  const startDate = new Date(
    endDate.getTime() - duration * 60 * 1000
  );

  const completed = task.status === 'completed';

  const title = completed
    ? `[SELESAI] ${task.title}`
    : task.title;

  const description = [
    task.description || '',
    '',
    `Status: ${completed ? 'Selesai' : 'Belum selesai'}`,
    'Disinkronkan dari aplikasi PilahRasa.',
  ].join('\n');

  return {
    summary: title,
    description,
    start: {
      dateTime: startDate.toISOString(),
      timeZone: 'Asia/Jakarta',
    },
    end: {
      dateTime: endDate.toISOString(),
      timeZone: 'Asia/Jakarta',
    },
  };
};

// ==========================================
// SYNC TASK TO GOOGLE CALENDAR
// ==========================================

export const syncTaskToGoogleCalendar = async (
  userId,
  taskId
) => {
  try {
    // Ambil data task terbaru dari database.
    const result = await pool.query(
      `SELECT
        id,
        user_id,
        title,
        description,
        status,
        deadline,
        duration_task,
        google_event_id
       FROM tasks
       WHERE id = $1 AND user_id = $2`,
      [taskId, userId]
    );

    if (result.rows.length === 0) {
      throw new Error('Task tidak ditemukan.');
    }

    const task = result.rows[0];

    // Task tanpa deadline tidak membutuhkan event.
    if (!task.deadline) {
      if (!task.google_event_id) {
        await updateSyncStatus(
          taskId,
          userId,
          'not_synced',
          null,
          null
        );

        return {
          success: true,
          message: 'Task tidak memiliki deadline.',
        };
      }

      const calendar = await getGoogleCalendarClient(userId);

      try {
        await calendar.events.delete({
          calendarId: 'primary',
          eventId: task.google_event_id,
        });
      } catch (error) {
        if (![404, 410].includes(error.code)) {
          throw error;
        }
      }

      await pool.query(
        `UPDATE tasks
         SET
           google_event_id = NULL,
           calendar_sync_status = 'not_synced',
           calendar_sync_error = NULL,
           calendar_synced_at = NULL
         WHERE id = $1 AND user_id = $2`,
        [taskId, userId]
      );

      return {
        success: true,
        message: 'Event dihapus karena deadline task dihilangkan.',
      };
    }

    const calendar = await getGoogleCalendarClient(userId);
    const event = buildCalendarEvent(task);

    let response;

    // Jika event sudah ada, perbarui event tersebut.
    if (task.google_event_id) {
      try {
        response = await calendar.events.update({
          calendarId: 'primary',
          eventId: task.google_event_id,
          requestBody: event,
        });
      } catch (error) {
        // Jika event sebelumnya sudah dihapus di Google,
        // buat event baru agar sinkronisasi tetap berjalan.
        if (![404, 410].includes(error.code)) {
          throw error;
        }

        response = await calendar.events.insert({
          calendarId: 'primary',
          requestBody: event,
        });
      }
    } else {
      // Task baru: buat event baru.
      response = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: event,
      });
    }

    const eventId = response.data.id;

    await pool.query(
      `UPDATE tasks
       SET
         google_event_id = $3,
         calendar_sync_status = 'synced',
         calendar_sync_error = NULL,
         calendar_synced_at = NOW()
       WHERE id = $1 AND user_id = $2`,
      [taskId, userId, eventId]
    );

    return {
      success: true,
      eventId,
    };
  } catch (error) {
    console.error(
      'Google Calendar task sync failed:',
      error.message
    );

    try {
      await updateSyncStatus(
        taskId,
        userId,
        'failed',
        null,
        error.message
      );
    } catch (dbError) {
      console.error(
        'Gagal menyimpan status sinkronisasi:',
        dbError.message
      );
    }

    return {
      success: false,
      message: error.message,
    };
  }
};

// ==========================================
// DELETE GOOGLE CALENDAR EVENT
// ==========================================

export const deleteGoogleCalendarEvent = async (
  userId,
  eventId
) => {
  if (!eventId) {
    return { success: true };
  }

  const calendar = await getGoogleCalendarClient(userId);

  try {
    await calendar.events.delete({
      calendarId: 'primary',
      eventId,
    });

    return { success: true };
  } catch (error) {
    // Event yang sudah tidak ada dianggap berhasil dihapus.
    if ([404, 410].includes(error.code)) {
      return { success: true };
    }

    throw error;
  }
};
