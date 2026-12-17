import pool from '../config/db.js';
import { createNotification } from '../services/NotificationService.js';

const PERIOD_DAYS_MAP = {
  Hari: 1,
  Minggu: 7,
  Bulan: 30,
  Tahun: 365,
};

const getUserId = (req) => req.user?.id || req.user?.sub;

const calculateTaskScore = (completedTasks, pendingTasks) => {
  const safeCompleted = Math.max(0, Number(completedTasks) || 0);
  const safePending = Math.max(0, Number(pendingTasks) || 0);
  const totalTasks = safeCompleted + safePending;

  if (totalTasks === 0) return 0;

  const score = (safeCompleted / totalTasks) * 100;
  return Math.round(Math.min(100, Math.max(0, score)));
};

const calculateScorePercent = (completedTasks, pendingTasks) => {
  return `${calculateTaskScore(completedTasks, pendingTasks)}%`;
};

export const createStressLog = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        message: 'Pengguna tidak terautentikasi.',
      });
    }

    const {
      stressLevel,
      moodLabel,
      triggerNote = null,
      logDate = null,
    } = req.body;

    // Validasi tingkat stres 1–5.
    const level = Number(stressLevel);

    if (
      !Number.isInteger(level) ||
      level < 1 ||
      level > 5
    ) {
      return res.status(400).json({
        message: 'Tingkat stres harus berupa angka 1 sampai 5.',
      });
    }

    // Mood wajib diisi.
    if (
      typeof moodLabel !== 'string' ||
      !moodLabel.trim()
    ) {
      return res.status(400).json({
        message: 'Mood wajib diisi.',
      });
    }

    if (moodLabel.trim().length > 50) {
      return res.status(400).json({
        message: 'Mood maksimal 50 karakter.',
      });
    }

    // Catatan pemicu bersifat opsional.
    if (
      triggerNote !== null &&
      typeof triggerNote !== 'string'
    ) {
      return res.status(400).json({
        message: 'Catatan pemicu harus berupa teks.',
      });
    }

    if (
      typeof triggerNote === 'string' &&
      triggerNote.length > 500
    ) {
      return res.status(400).json({
        message: 'Catatan pemicu maksimal 500 karakter.',
      });
    }

    // Tanggal opsional dengan format YYYY-MM-DD.
    if (
      logDate !== null &&
      (
        typeof logDate !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(logDate) ||
        Number.isNaN(Date.parse(`${logDate}T00:00:00Z`)) ||
        new Date(`${logDate}T00:00:00Z`).toISOString().slice(0, 10) !== logDate
      )
    ) {
      return res.status(400).json({
        message: 'Format tanggal harus YYYY-MM-DD.',
      });
    }

    // Simpan catatan stres.
    const result = await pool.query(
      `INSERT INTO public.stress_logs (
        user_id,
        stress_level,
        mood_label,
        trigger_note,
        log_date
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        COALESCE($5::date, (NOW() AT TIME ZONE 'Asia/Jakarta')::date)
      )
      RETURNING
        id,
        user_id,
        stress_level,
        mood_label,
        trigger_note,
        log_date,
        created_at`,
      [
        userId,
        level,
        moodLabel.trim(),
        triggerNote?.trim() || null,
        logDate,
      ]
    );

    const stressLog = result.rows[0];

    // Notifikasi hanya untuk tingkat stres 4 dan 5.
    let notificationResult = null;

    if (level >= 4) {
      try {
        notificationResult = await createNotification({
          userId,
          title: 'Jangan Lupa Jaga Dirimu 💜',
          message:
            'Kamu sedang mencatat tingkat stres yang cukup tinggi. Coba luangkan waktu sejenak untuk beristirahat dan melakukan hal yang membuatmu nyaman.',
          type: 'stress',
          url: '/',
          sendPush: true,
          dedupeKey: `stress-log-${stressLog.id}`,
        });
      } catch (notificationError) {
        // Catatan tetap berhasil disimpan meskipun notifikasi gagal.
        console.error(
          'STRESS LOG - NOTIFICATION ERROR:',
          notificationError
        );
      }
    }

    return res.status(201).json({
      message: 'Catatan stres berhasil disimpan.',
      data: {
        ...stressLog,
        notificationSent: Boolean(
          notificationResult && !notificationResult.skipped
        ),
      },
    });
  } catch (err) {
    console.error('STRESS CONTROLLER - CREATE LOG ERROR:', err);

    return res.status(500).json({
      message: 'Gagal menyimpan catatan stres.',
      error: err.message,
    });
  }
};
export const startSession = async (req, res) => {
  try {
    const userId = getUserId(req);

    return res.status(201).json({
      message: 'Sesi berhasil dimulai',
      data: {
        userId,
        startedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('STRESS CONTROLLER - START SESSION ERROR:', err);

    return res.status(500).json({
      message: 'Gagal memulai sesi',
      error: err.message,
    });
  }
};

export const getTaskStats = async (req, res) => {
  try {
    const userId = getUserId(req);

    const result = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'done') AS completed_tasks,
         COUNT(*) FILTER (WHERE status = 'pending') AS pending_tasks,
         COUNT(*) AS total_tasks
       FROM tasks
       WHERE user_id = $1`,
      [userId]
    );

    const row = result.rows[0] || {};
    const completedTasks = Number(row.completed_tasks || 0);
    const pendingTasks = Number(row.pending_tasks || 0);
    const totalTasks = Number(row.total_tasks || 0);
    const productivityScore = calculateTaskScore(
      completedTasks,
      pendingTasks
    );

    return res.json({
      message: 'Statistik card task berhasil diambil',
      data: {
        completedTasks,
        pendingTasks,
        totalTasks,
        productivityScore,
      },
    });
  } catch (err) {
    console.error('STRESS CONTROLLER - GET TASK STATS ERROR:', err);

    return res.status(500).json({
      message: 'Gagal mengambil statistik card task',
      error: err.message,
    });
  }
};

export const getProductivitySummary = async (req, res) => {
  try {
    const userId = getUserId(req);
    const rawPeriod = String(req.query.period || 'Minggu');
    const days = PERIOD_DAYS_MAP[rawPeriod] ?? 7;

    const periodResult = await pool.query(
      `SELECT
         COUNT(*) FILTER (
           WHERE status = 'done'
             AND (COALESCE(updated_at, created_at) AT TIME ZONE 'Asia/Jakarta') >=
                 ((NOW() AT TIME ZONE 'Asia/Jakarta') - make_interval(days => $2::int))
         ) AS completed,
         COUNT(*) FILTER (WHERE status = 'pending') AS pending,
         COALESCE(SUM(duration_task) FILTER (
           WHERE status = 'done'
             AND (COALESCE(updated_at, created_at) AT TIME ZONE 'Asia/Jakarta') >=
                 ((NOW() AT TIME ZONE 'Asia/Jakarta') - make_interval(days => $2::int))
         ), 0) AS focus_minutes
       FROM tasks
       WHERE user_id = $1`,
      [userId, days]
    );

    const completed = Number(periodResult.rows[0]?.completed || 0);
    const pending = Number(periodResult.rows[0]?.pending || 0);
    const focusMinutes = Number(periodResult.rows[0]?.focus_minutes || 0);

    return res.json({
      message: 'Ringkasan produktivitas berhasil diambil',
      data: {
        period: rawPeriod,
        completed,
        pending,
        focusMinutes,
        score: calculateScorePercent(completed, pending),
      },
    });
  } catch (err) {
    console.error('STRESS CONTROLLER - GET SUMMARY ERROR:', err);

    return res.status(500).json({
      message: 'Gagal mengambil ringkasan produktivitas',
      error: err.message,
    });
  }
};

export const getWeeklyTaskChart = async (req, res) => {
  try {
    const userId = getUserId(req);

    const result = await pool.query(
      `WITH week_days AS (
         SELECT generate_series(0, 6) AS day_offset
       ),
       start_of_week AS (
         SELECT date_trunc('week', (NOW() AT TIME ZONE 'Asia/Jakarta'))::date AS monday_date
       ),
       daily_tasks AS (
         SELECT
           ((updated_at AT TIME ZONE 'Asia/Jakarta')::date - (SELECT monday_date FROM start_of_week)) AS day_offset,
           COUNT(*) FILTER (WHERE status = 'done') AS completed_tasks,
           COUNT(*) FILTER (WHERE status = 'pending') AS pending_tasks,
           COALESCE(SUM(duration_task) FILTER (WHERE status = 'done'), 0) AS focus_minutes
         FROM tasks
         WHERE user_id = $1
           AND (updated_at AT TIME ZONE 'Asia/Jakarta')::date >= (SELECT monday_date FROM start_of_week)
           AND (updated_at AT TIME ZONE 'Asia/Jakarta')::date < (SELECT monday_date FROM start_of_week) + INTERVAL '7 days'
         GROUP BY 1
       )
       SELECT
         w.day_offset,
         CASE w.day_offset
           WHEN 0 THEN 'Sen'
           WHEN 1 THEN 'Sel'
           WHEN 2 THEN 'Rab'
           WHEN 3 THEN 'Kam'
           WHEN 4 THEN 'Jum'
           WHEN 5 THEN 'Sab'
           WHEN 6 THEN 'Min'
         END AS label,
         COALESCE(d.completed_tasks, 0)::int AS completed_tasks,
         COALESCE(d.pending_tasks, 0)::int AS pending_tasks,
         COALESCE(d.focus_minutes, 0)::int AS focus_minutes
       FROM week_days w
       LEFT JOIN daily_tasks d ON d.day_offset = w.day_offset
       ORDER BY w.day_offset ASC`,
      [userId]
    );

    const chartData = result.rows.map((item) => ({
      dayOffset: item.day_offset,
      label: item.label,
      completedTasks: item.completed_tasks,
      pendingTasks: item.pending_tasks,
      focusMinutes: item.focus_minutes,
      score: calculateTaskScore(item.completed_tasks, item.pending_tasks),
    }));

    return res.json({
      message: 'Data grafik mingguan berhasil diambil',
      data: chartData,
    });
  } catch (err) {
    console.error('STRESS CONTROLLER - GET WEEKLY CHART ERROR:', err);

    return res.status(500).json({
      message: 'Gagal mengambil data grafik mingguan',
      error: err.message,
    });
  }
};

export const getTaskCompletionDonut = async (req, res) => {
  try {
    const userId = getUserId(req);

    const result = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'done') AS completed,
         COUNT(*) FILTER (WHERE status = 'pending') AS pending
       FROM tasks
       WHERE user_id = $1`,
      [userId]
    );

    const completed = Number(result.rows[0]?.completed || 0);
    const pending = Number(result.rows[0]?.pending || 0);

    return res.json({
      message: 'Data donut tugas berhasil diambil',
      data: {
        completed,
        pending,
        total: completed + pending,
      },
    });
  } catch (err) {
    console.error('STRESS CONTROLLER - GET TASK DONUT ERROR:', err);

    return res.status(500).json({
      message: 'Gagal mengambil data donut tugas',
      error: err.message,
    });
  }
};

export const getFocusChart = async (req, res) => {
  try {
    const userId = getUserId(req);

    const result = await pool.query(
      `SELECT
         to_char(
           date_trunc('hour', COALESCE(updated_at, created_at) AT TIME ZONE 'Asia/Jakarta'),
           'HH24:MI'
         ) AS label,
         COALESCE(SUM(duration_task), 0)::int AS minutes,
         COUNT(*)::int AS sessions
       FROM tasks
       WHERE user_id = $1
         AND status = 'done'
         AND (COALESCE(updated_at, created_at) AT TIME ZONE 'Asia/Jakarta')::date =
             (NOW() AT TIME ZONE 'Asia/Jakarta')::date
       GROUP BY 1
       ORDER BY 1`,
      [userId]
    );

    return res.json({
      message: 'Data grafik fokus harian berhasil diambil',
      data: { items: result.rows },
    });
  } catch (err) {
    console.error('STRESS CONTROLLER - GET FOCUS CHART ERROR:', err);

    return res.status(500).json({
      message: 'Gagal mengambil data grafik fokus',
      error: err.message,
    });
  }
};

// Label selalu lengkap, data kosong diisi 0. Semua dihitung dari kalender WIB hari ini.
const PRODUCTIVITY_CHART_CONFIG = {
  // Hari ini, per 2 jam (12 batang)
  Hari: {
    where: `local_ts::date = (NOW() AT TIME ZONE 'Asia/Jakarta')::date`,
    bucket: `FLOOR(EXTRACT(HOUR FROM local_ts) / 2)::int`,
    labels: Array.from({ length: 12 }, (_, i) => `${String(i * 2).padStart(2, '0')}:00`),
  },
  // Minggu ini, Senin sampai Minggu
  Minggu: {
    where: `local_ts::date >= date_trunc('week', NOW() AT TIME ZONE 'Asia/Jakarta')::date
            AND local_ts::date < date_trunc('week', NOW() AT TIME ZONE 'Asia/Jakarta')::date + 7`,
    bucket: `(local_ts::date - date_trunc('week', NOW() AT TIME ZONE 'Asia/Jakarta')::date)`,
    labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
  },
  // Bulan ini, per minggu (tanggal 22 ke atas masuk Mgg 4)
  Bulan: {
    where: `date_trunc('month', local_ts) = date_trunc('month', NOW() AT TIME ZONE 'Asia/Jakarta')`,
    bucket: `LEAST((EXTRACT(DAY FROM local_ts)::int - 1) / 7, 3)`,
    labels: ['Mgg 1', 'Mgg 2', 'Mgg 3', 'Mgg 4'],
  },
  // Tahun ini, per bulan
  Tahun: {
    where: `date_trunc('year', local_ts) = date_trunc('year', NOW() AT TIME ZONE 'Asia/Jakarta')`,
    bucket: `EXTRACT(MONTH FROM local_ts)::int - 1`,
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
  },
};

export const getProductivityChart = async (req, res) => {
  try {
    const userId = getUserId(req);
    const rawPeriod = String(req.query.period || 'Minggu');
    const cfg = PRODUCTIVITY_CHART_CONFIG[rawPeriod] || PRODUCTIVITY_CHART_CONFIG.Minggu;

    const result = await pool.query(
      `SELECT
         bucket,
         COUNT(*) FILTER (WHERE status = 'done')::int AS completed,
         COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
         COALESCE(SUM(duration_task) FILTER (WHERE status = 'done'), 0)::int AS focus_minutes
       FROM (
         SELECT
           status,
           duration_task,
           ${cfg.bucket} AS bucket
         FROM (
           SELECT
             status,
             duration_task,
             (COALESCE(updated_at, created_at) AT TIME ZONE 'Asia/Jakarta') AS local_ts
           FROM tasks
           WHERE user_id = $1
         ) t
         WHERE ${cfg.where}
       ) b
       GROUP BY bucket`,
      [userId]
    );

    const byBucket = new Map(result.rows.map((r) => [Number(r.bucket), r]));

    const items = cfg.labels.map((label, index) => {
      const row = byBucket.get(index);
      const completed = row?.completed ?? 0;
      const pending = row?.pending ?? 0;

      return {
        label,
        value: calculateTaskScore(completed, pending),
        completed,
        pending,
        focusMinutes: row?.focus_minutes ?? 0,
      };
    });

    return res.json({
      message: 'Data grafik produktivitas berhasil diambil',
      data: { period: rawPeriod, items },
    });
  } catch (err) {
    console.error('STRESS CONTROLLER - GET PRODUCTIVITY CHART ERROR:', err);

    return res.status(500).json({
      message: 'Gagal mengambil data grafik produktivitas',
      error: err.message,
    });
  }
};
