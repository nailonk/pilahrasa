
import {
  createOAuth2Client,
  CALENDAR_SCOPES,
} from '../config/google.js';

import { SignJWT, jwtVerify } from 'jose';
import { google } from 'googleapis';
import pool from '../config/db.js';
import {
  createCipheriv,
  randomBytes,
} from 'crypto';

const stateSecret = new TextEncoder().encode(
  process.env.CALENDAR_STATE_SECRET
);

const encryptionKey = Buffer.from(
  process.env.CALENDAR_TOKEN_ENCRYPTION_KEY || '',
  'hex'
);

if (encryptionKey.length !== 32) {
  throw new Error(
    'CALENDAR_TOKEN_ENCRYPTION_KEY harus berupa 64 karakter hex'
  );
}

// Mengenkripsi token menggunakan AES-256-GCM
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

// Memulai koneksi Google Calendar
export const connectGoogleCalendar = async (req, res) => {
  try {
    const state = await new SignJWT({
      userId: req.user.id,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('10m')
      .sign(stateSecret);

    const oauth2Client = createOAuth2Client();

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: CALENDAR_SCOPES,
      state,
    });

    return res.json({ url: authUrl });
  } catch (error) {
    console.error(
      'Gagal membuat URL Google:',
      error.message
    );

    return res.status(500).json({
      message: 'Gagal memulai koneksi Google Calendar',
    });
  }
};

// Callback Google Calendar
export const googleCalendarCallback = async (req, res) => {
  try {
    const { code, state, error } = req.query;

    const frontendUrl =
      process.env.FRONTEND_URL || 'http://localhost:5173';

    if (error) {
      return res.redirect(
        `${frontendUrl}/?calendar=denied`
      );
    }

    if (!code || !state) {
      return res.redirect(
        `${frontendUrl}/?calendar=failed`
      );
    }

    // Verifikasi state
    const { payload } = await jwtVerify(
      state,
      stateSecret,
      { algorithms: ['HS256'] }
    );

    if (!payload.userId) {
      return res.redirect(
        `${frontendUrl}/?calendar=failed`
      );
    }

    // Tukarkan authorization code dengan token
    const oauth2Client = createOAuth2Client();

    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.access_token) {
      return res.redirect(
        `${frontendUrl}/?calendar=failed`
      );
    }

    oauth2Client.setCredentials(tokens);

    // Ambil identitas Google
    const oauth2 = google.oauth2({
      auth: oauth2Client,
      version: 'v2',
    });

    const { data: googleUser } =
      await oauth2.userinfo.get();

    if (!googleUser.id || !googleUser.email) {
      return res.redirect(
        `${frontendUrl}/?calendar=failed`
      );
    }

    // Enkripsi token
    const encryptedAccessToken = encryptToken(
      tokens.access_token
    );

    const encryptedRefreshToken = encryptToken(
      tokens.refresh_token
    );

    const expiresAt = tokens.expiry_date
      ? new Date(tokens.expiry_date)
      : null;

    // Simpan token ke database
    const result = await pool.query(
      `UPDATE public.users
       SET
         google_id = $2,
         email = $3,
         username = $4,
         google_access_token = $5,
         google_refresh_token = COALESCE(
           $6,
           google_refresh_token
         ),
         google_token_expires_at = $7,
         calendar_sync_enabled = TRUE
       WHERE id = $1
       RETURNING id`,
      [
        payload.userId,
        googleUser.id,
        googleUser.email,
        googleUser.name || null,
        encryptedAccessToken,
        encryptedRefreshToken,
        expiresAt,
      ]
    );

    if (result.rowCount === 0) {
      return res.redirect(
        `${frontendUrl}/?calendar=failed`
      );
    }

    console.log(
      'Google Calendar berhasil terhubung:',
      payload.userId
    );

    return res.redirect(
      `${frontendUrl}/?calendar=connected`
    );

  } catch (error) {
    console.error('Callback Google Calendar gagal:', {
      message: error.message,
      code: error.code,
      response: error.response?.data?.error,
    });

    const frontendUrl =
      process.env.FRONTEND_URL || 'http://localhost:5173';

    return res.redirect(
      `${frontendUrl}/?calendar=failed`
    );
  }
};

// Memeriksa status koneksi Google Calendar
export const getCalendarStatus = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT calendar_sync_enabled
       FROM public.users
       WHERE id = $1`,
      [req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Pengguna tidak ditemukan',
      });
    }

    return res.status(200).json({
      connected:
        result.rows[0].calendar_sync_enabled === true,
    });

  } catch (error) {
    console.error(
      'Gagal memeriksa status Calendar:',
      error.message
    );

    return res.status(500).json({
      message: 'Gagal memeriksa status Google Calendar',
    });
  }
};
