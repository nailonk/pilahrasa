
import pool from '../config/db.js';

export const startSession = async (req, res) => {
  try {
    const { id, email } = req.user;

    if (!id || !email) {
      return res.status(400).json({
        message: 'Identitas pengguna tidak lengkap',
      });
    }

    const result = await pool.query(
      `INSERT INTO public.users (id, email, google_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (id)
       DO UPDATE SET email = EXCLUDED.email
       RETURNING id, email`,
      [id, email, id]
    );

    return res.status(200).json({
      message: 'Data pengguna berhasil disinkronkan',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Gagal sinkronisasi pengguna:', error.message);

    return res.status(500).json({
      message: 'Gagal menyimpan data pengguna',
    });
  }
};
