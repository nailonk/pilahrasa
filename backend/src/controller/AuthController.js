
import pool from '../config/db.js';

export const startSession = async (req, res) => {
  try {
    const { id, email, fullName } = req.user;

    if (!id || !email) {
      return res.status(400).json({
        message: 'Identitas pengguna tidak lengkap',
      });
    }

    console.log('AUTH SYNC DEBUG:', { id, email });

    const result = await pool.query(
      `INSERT INTO public.users (id, email, username)
       VALUES ($1, $2, $3)
       ON CONFLICT (id)
       DO UPDATE SET
         email = EXCLUDED.email,
         username = COALESCE(
           EXCLUDED.username,
           public.users.username
         )
       RETURNING id, email, username`,
      [id, email, fullName || null]
    );

    return res.status(200).json({
      message: 'Data pengguna berhasil disinkronkan',
      user: result.rows[0],
    });

  } catch (error) {
    console.error('AUTH DATABASE ERROR:', {
      code: error.code,
      constraint: error.constraint,
      detail: error.detail,
      message: error.message,
    });

    if (error.code === '23505') {
      return res.status(409).json({
        message: 'Terjadi konflik data pengguna.',
      });
    }

    return res.status(500).json({
      message: 'Gagal menyimpan data pengguna.',
    });
  }
};
