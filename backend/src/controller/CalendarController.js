import 'dotenv/config';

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

import {
  testGoogleCalendarConnection,
} from '../services/GoogleCalendarService.js';

// ---------- Konfigurasi (divalidasi saat server start) ----------

const stateSecretValue = process.env.CALENDAR_STATE_SECRET || '';

if (Buffer.byteLength(stateSecretValue, 'utf8') < 32) {
  throw new Error('CALENDAR_STATE_SECRET wajib tersedia dan minimal 32 byte');
}

const stateSecret = new TextEncoder().encode(stateSecretValue);

const encryptionKeyHex = process.env.CALENDAR_TOKEN_ENCRYPTION_KEY || '';

if (!/^[0-9a-fA-F]{64}$/.test(encryptionKeyHex)) {
  throw new Error('CALENDAR_TOKEN_ENCRYPTION_KEY harus berupa 64 karakter hex');
}

const encryptionKey = Buffer.from(encryptionKeyHex, 'hex');

// Tanpa ini redirect akan menuju "undefined/?calendar=..."
const frontendUrl = (process.env.FRONTEND_URL || '').replace(/\/+$/, '');

if (!frontendUrl) {
  throw new Error('FRONTEND_URL wajib diatur di .env backend');
}

// Penanda khusus agar JWT lain yang memakai secret sama tidak bisa dipakai sebagai state
const STATE_ISSUER = 'pilahrasa';
const STATE_AUDIENCE = 'google-calendar-connect';

// ---------- Helper ----------

const encryptToken = (token) => {
  if (!token) return null;

  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey, iv);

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

const redirectCalendar = (res, status) => {
  return res.redirect(`${frontendUrl}/?calendar=${status}`);
};

// ---------- Handler ----------

export const connectGoogleCalendar = async (req, res) => {
  try {
    const state = await new SignJWT({ userId: req.user.id })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuer(STATE_ISSUER)
      .setAudience(STATE_AUDIENCE)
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

    return res.status(200).json({ url: authUrl });
  } catch (error) {
    console.error('Gagal membuat URL Google:', error.message);

    return res.status(500).json({
      message: 'Gagal memulai koneksi Google Calendar',
    });
  }
};

export const googleCalendarCallback = async (req, res) => {
  try {
    const { code, state, error } = req.query;

    // Pengguna menekan "Batal" / menolak izin di halaman Google
    if (error) {
      console.error('Google OAuth ditolak:', error);
      return redirectCalendar(res, 'denied');
    }

    if (
      !code ||
      !state ||
      typeof code !== 'string' ||
      typeof state !== 'string'
    ) {
      return redirectCalendar(res, 'failed');
    }

    const { payload } = await jwtVerify(state, stateSecret, {
      algorithms: ['HS256'],
      issuer: STATE_ISSUER,
      audience: STATE_AUDIENCE,
    });

    if (typeof payload.userId !== 'string' || !payload.userId) {
      return redirectCalendar(res, 'failed');
    }

    const oauth2Client = createOAuth2Client();

    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.access_token) {
      return redirectCalendar(res, 'failed');
    }

    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({
      auth: oauth2Client,
      version: 'v2',
    });

    const { data: googleUser } = await oauth2.userinfo.get();

    if (
      !googleUser.id ||
      !googleUser.email ||
      googleUser.verified_email !== true
    ) {
      return redirectCalendar(res, 'failed');
    }

    const existingResult = await pool.query(
      `SELECT google_id, google_refresh_token
       FROM public.users
       WHERE id = $1`,
      [payload.userId]
    );

    if (existingResult.rowCount === 0) {
      return redirectCalendar(res, 'failed');
    }

    const existingUser = existingResult.rows[0];

    // Satu akun Google tidak boleh terhubung ke dua pengguna PilahRasa sekaligus
    const conflictResult = await pool.query(
      `SELECT 1
       FROM public.users
       WHERE google_id = $1::varchar AND id <> $2
       LIMIT 1`,
      [googleUser.id, payload.userId]
    );

    if (conflictResult.rowCount > 0) {
      console.warn('Akun Google sudah terhubung ke pengguna lain');
      return redirectCalendar(res, 'failed');
    }

    const isSameGoogleAccount = existingUser.google_id === googleUser.id;

    if (!isSameGoogleAccount && !tokens.refresh_token) {
      console.error('Refresh token tidak tersedia untuk akun Google baru');
      return redirectCalendar(res, 'failed');
    }

    if (
      isSameGoogleAccount &&
      !tokens.refresh_token &&
      !existingUser.google_refresh_token
    ) {
      return redirectCalendar(res, 'failed');
    }

    const encryptedAccessToken = encryptToken(tokens.access_token);
    const encryptedRefreshToken = encryptToken(tokens.refresh_token);

    const expiresAt = tokens.expiry_date ? new Date(tokens.expiry_date) : null;

    const result = await pool.query(
      `UPDATE public.users
       SET
         google_id = $2::varchar,
         google_email = $3,
         google_name = $4,
         google_access_token = $5,

         google_refresh_token = CASE
           WHEN google_id IS DISTINCT FROM $2::varchar
             THEN $6
           ELSE COALESCE($6, google_refresh_token)
         END,

         google_token_expires_at = COALESCE($7, google_token_expires_at),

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
      return redirectCalendar(res, 'failed');
    }

    console.log('Google Calendar berhasil terhubung');

    return redirectCalendar(res, 'connected');
  } catch (error) {
    console.error('Callback Google Calendar gagal:', {
      message: error.message,
      code: error.code,
      response: error.response?.data?.error,
    });

    return redirectCalendar(res, 'failed');
  }
};

export const getCalendarStatus = async (req, res) => {
  try {
    // Dianggap terhubung hanya jika sinkronisasi aktif DAN token benar-benar tersimpan.
    // Token tidak ikut diambil, cukup dicek keberadaannya.
    const result = await pool.query(
      `SELECT
         calendar_sync_enabled,
         google_email,
         (google_refresh_token IS NOT NULL) AS has_token
       FROM public.users
       WHERE id = $1`,
      [req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Pengguna tidak ditemukan',
      });
    }

    const user = result.rows[0];

    const connected =
      user.calendar_sync_enabled === true && user.has_token === true;

    return res.status(200).json({
      connected,
      googleEmail: connected ? user.google_email : null,
    });
  } catch (error) {
    console.error('Gagal memeriksa status Calendar:', error.message);

    return res.status(500).json({
      message: 'Gagal memeriksa status Google Calendar',
    });
  }
};

export const testCalendarConnection = async (req, res) => {
  try {
    const result = await testGoogleCalendarConnection(req.user.id);

    return res.status(200).json({
      message: 'Koneksi Google Calendar berhasil.',
      ...result,
    });
  } catch (error) {
    console.error('Google Calendar connection error:', error.message);

    return res.status(500).json({
      message: 'Gagal menghubungkan Google Calendar.',
    });
  }
};