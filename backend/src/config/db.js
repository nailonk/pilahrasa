import { Pool } from 'pg';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL belum diatur di file .env');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

// Tes koneksi langsung saat aplikasi dijalankan
pool.query('SELECT NOW()')
  .then((res) => {
    console.log('Database Supabase tersambung! Waktu server:', res.rows[0].now);
  })
  .catch((err) => {
    console.error('Gagal tersambung ke Supabase:', err.message);
  });

export default pool;