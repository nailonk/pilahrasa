
import pool from '../config/db.js';

export const startSession = async (req, res) => {
  try {
    const { id, email, fullName } = req.user;

    if (!id || !email) {
      return res.status(400).json({
        message: 'Identitas pengguna tidak lengkap.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = fullName?.trim() || null;

    console.log('AUTH SYNC:', {
      id,
      email: normalizedEmail,
    });

    const result = await pool.query(
      `SELECT id, email, username
       FROM public.users
       WHERE id = $1
       LIMIT 1`,
      [id]
    );

    if (result.rows.length === 0) {
      console.error('AUTH PROFILE NOT FOUND:', {
        id,
        email: normalizedEmail,
      });

      return res.status(409).json({
        message: 'Profil pengguna belum tersedia. Silakan coba login kembali.',
      });
    }

    const user = result.rows[0];

    if (user.email.trim().toLowerCase() !== normalizedEmail) {
      console.warn('AUTH EMAIL MISMATCH:', {
        id,
        databaseEmail: user.email,
        incomingEmail: normalizedEmail,
      });

      return res.status(409).json({
        message: 'Email akun tidak sesuai dengan profil pengguna.',
      });
    }

    const updatedUser = await pool.query(
      `UPDATE public.users
       SET username = COALESCE($2, username)
       WHERE id = $1
       RETURNING id, email, username`,
      [id, normalizedName]
    );

    return res.status(200).json({
      message: 'Pengguna berhasil disinkronkan.',
      user: updatedUser.rows[0],
    });

  } catch (error) {
    console.error('AUTH DATABASE ERROR:', {
      code: error.code,
      constraint: error.constraint,
      message: error.message,
    });

    return res.status(500).json({
      message: 'Gagal memproses profil pengguna.',
    });
  }
};
