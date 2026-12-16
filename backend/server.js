
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pool from './src/config/db.js';

import authRoutes from './src/routes/AuthRoutes.js';
import sessionRoutes from './src/routes/SessionRoutes.js';
import taskRoutes from './src/routes/TaskRoutes.js';
import stressRoutes from './src/routes/StressRoutes.js';
import calendarRoutes from './src/routes/CalendarRoutes.js';
import notificationRoutes from './src/routes/NotificationRoutes.js';
import musicRoutes from './src/routes/musicRoutes.js';
import { startNotificationScheduler } from './src/scheduler/NotificationScheduler.js';

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/auth', authRoutes);
app.use('/session', sessionRoutes);
app.use('/task', taskRoutes);
app.use('/stress', stressRoutes);
app.use('/calendar', calendarRoutes);
app.use('/notification', notificationRoutes);
app.use('/api', musicRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'PilahRasa Backend',
  });
});

// Database Health Check
app.get('/health/db', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT current_database() AS db, NOW() AS time'
    );

    res.json({
      status: 'connected',
      database: result.rows[0].db,
      server_time: result.rows[0].time,
    });
  } catch (err) {
    res.status(500).json({
      status: 'disconnected',
      error: err.message,
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);

  startNotificationScheduler();
});