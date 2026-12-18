import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pool from './src/config/db.js';

import authRoutes from './src/routes/AuthRoutes.js';
import dashboardRoutes from './src/routes/DashboardRoutes.js';
import sessionRoutes from './src/routes/SessionRoutes.js';
import taskRoutes from './src/routes/TaskRoutes.js';
import stressRoutes from './src/routes/StressRoutes.js';
import calendarRoutes from './src/routes/CalendarRoutes.js';
import notificationRoutes from './src/routes/NotificationRoutes.js';
import { startNotificationScheduler } from './src/jobs/DeadlineReminderJob.js';

const app = express();

app.disable('x-powered-by');
const trustProxyRaw =
  process.env.TRUST_PROXY ||
  (process.env.NODE_ENV === 'production' ? '1' : '0');

app.set(
  'trust proxy',
  /^\d+$/.test(trustProxyRaw) ? Number(trustProxyRaw) : trustProxyRaw
);

if (!process.env.CLIENT_ORIGINS?.trim()) {
  throw new Error(
    'CLIENT_ORIGINS belum diatur di file .env'
  );
}

const allowedOrigins = process.env.CLIENT_ORIGINS
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Origin tidak diizinkan oleh CORS.'));
    },
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);


app.use(helmet());

app.use(express.json({ limit: '10kb' }));
app.use((req, res, next) => {
  req.body ??= {};
  next();
});

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Terlalu banyak permintaan. Coba lagi nanti.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Terlalu banyak percobaan. Coba lagi nanti.' },
});

app.use(globalLimiter);

app.use('/auth', authLimiter, authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/session', sessionRoutes);
app.use('/task', taskRoutes);
app.use('/stress', stressRoutes);
app.use('/calendar', calendarRoutes);
app.use('/notification', notificationRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/health/db', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'connected' });
  } catch (err) {
    console.error('HEALTH DB ERROR:', err.message);
    res.status(503).json({ status: 'disconnected' });
  }
});

app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan.' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Format JSON tidak valid.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Ukuran data terlalu besar.' });
  }
  if (err.message === 'Origin tidak diizinkan oleh CORS.') {
    return res.status(403).json({ message: err.message });
  }

  console.error('UNHANDLED ERROR:', err.message);
  return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
  startNotificationScheduler();
});