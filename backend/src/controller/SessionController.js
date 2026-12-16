import pool from '../config/db.js';
import { createNotification } from '../services/NotificationService.js';

// Validasi UUID umum (semua versi)
const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const VALID_SESSION_TYPES = ['focus', 'break'];

// Rumus penentuan short break & long break di backend
export function calculateSessionBreaks(rawDurationMinutes) {
  const duration = Math.max(0, Math.round(Number(rawDurationMinutes) || 0));

  if (duration === 0) {
    return {
      sessionDurationMinutes: 0,
      shortBreakMinutes: 0,
      shortBreakCount: 0,
      shortBreakTriggers: [],
      totalShortBreakMinutes: 0,
      longBreakMinutes: 0,
      totalBreakMinutes: 0,
      timeline: [],
    };
  }

  const shortBreakDuration = 5;
  const shortBreakTriggers = [];

  // Short break hanya ada jika fokus masih berlanjut setelah menit ke-30
  for (let minute = 30; minute < duration; minute += 30) {
    shortBreakTriggers.push(minute);
  }

  const shortBreakCount = shortBreakTriggers.length;
  const totalShortBreakMinutes = shortBreakCount * shortBreakDuration;

  // Jika tidak ada short break, durasinya 0
  const shortBreakMinutes = shortBreakCount > 0 ? shortBreakDuration : 0;

  const longBreakMinutes = Math.min(
    30,
    Math.max(10, 10 + Math.floor(duration / 30) * 5)
  );

  const timeline = [];

  if (shortBreakCount === 0) {
    timeline.push({
      type: 'focus',
      label: 'Waktu Fokus',
      durationMinutes: duration,
    });
  } else {
    let prevMinute = 0;

    for (const triggerMinute of shortBreakTriggers) {
      timeline.push({
        type: 'focus',
        label: 'Waktu Fokus',
        durationMinutes: triggerMinute - prevMinute,
      });

      timeline.push({
        type: 'short_break',
        label: 'Short Break',
        durationMinutes: shortBreakDuration,
      });

      prevMinute = triggerMinute;
    }

    if (duration - prevMinute > 0) {
      timeline.push({
        type: 'focus',
        label: 'Waktu Fokus',
        durationMinutes: duration - prevMinute,
      });
    }
  }

  timeline.push({
    type: 'long_break',
    label: 'Long Break',
    durationMinutes: longBreakMinutes,
  });

  return {
    sessionDurationMinutes: duration,
    shortBreakMinutes,
    shortBreakCount,
    shortBreakTriggers,
    totalShortBreakMinutes,
    longBreakMinutes,
    totalBreakMinutes: totalShortBreakMinutes + longBreakMinutes,
    timeline,
  };
}

// Mulai sesi baru
export const startSession = async (req, res) => {
  try {
    // Identitas pengguna diambil dari token Supabase
    const userId = req.user.id;

    const {
      task_id = null,
      session_type = 'focus',
      break_duration,
    } = req.body;

    if (!VALID_SESSION_TYPES.includes(session_type)) {
      return res.status(400).json({
        message: "session_type hanya boleh 'focus' atau 'break'",
      });
    }

    if (task_id && !uuidRegex.test(task_id)) {
      return res.status(400).json({
        message: 'Format task_id tidak valid',
      });
    }

    let durationToUse = null;

    if (session_type === 'focus') {
      if (!task_id) {
        return res.status(400).json({
          message: 'task_id wajib diisi untuk sesi fokus',
        });
      }

      // Pastikan tugas memang milik pengguna yang login
      const taskResult = await pool.query(
        `SELECT id, duration_task
         FROM tasks
         WHERE id = $1 AND user_id = $2`,
        [task_id, userId]
      );

      if (taskResult.rowCount === 0) {
        return res.status(404).json({
          message: 'Tugas tidak ditemukan',
        });
      }

      durationToUse = taskResult.rows[0].duration_task;

      if (!durationToUse || durationToUse <= 0) {
        return res.status(400).json({
          message: 'Tugas belum memiliki durasi yang valid',
        });
      }
    } else {
      durationToUse = Number(break_duration) || 5;

      if (durationToUse <= 0) {
        return res.status(400).json({
          message: 'Durasi break harus lebih dari 0',
        });
      }
    }

    // Tabel focus_sessions tidak punya kolom status
    const result = await pool.query(
      `INSERT INTO focus_sessions (
        user_id,
        task_id,
        session_type,
        duration_task,
        started_at
      )
      VALUES ($1, $2, $3, $4, NOW())
      RETURNING *`,
      [userId, task_id, session_type, Math.round(durationToUse)]
    );

    const breakPlan = calculateSessionBreaks(result.rows[0].duration_task);

    return res.status(201).json({
      message: 'Sesi dimulai',
      data: {
        ...result.rows[0],
        break_plan: breakPlan,
      },
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: 'Gagal memulai sesi',
      error: err.message,
    });
  }
};


// Ambil sesi aktif (ended_at IS NULL) milik user
export const getActiveSession = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT
        s.id,
        s.user_id,
        s.task_id,
        t.title AS task_title,
        s.session_type,
        s.duration_task,
        s.started_at,
        s.ended_at
      FROM focus_sessions s
      LEFT JOIN tasks t ON t.id = s.task_id
      WHERE s.user_id = $1
        AND s.ended_at IS NULL
      ORDER BY s.started_at DESC
      LIMIT 1`,
      [userId]
    );

    if (result.rowCount === 0) {
      return res.json({ active: false, data: null });
    }

    const session = result.rows[0];
    return res.json({
      active: true,
      data: {
        ...session,
        break_plan: calculateSessionBreaks(session.duration_task),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: 'Gagal mengambil sesi aktif',
      error: err.message,
    });
  }
};


// Selesaikan atau batalkan sesi

export const finishSession = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { status = 'completed' } = req.body;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        message: 'Format id sesi tidak valid',
      });
    }

    if (!['completed', 'cancelled'].includes(status)) {
      return res.status(400).json({
        message: "Status hanya boleh 'completed' atau 'cancelled'",
      });
    }

    // Sesi dibatalkan: tetap hapus seperti perilaku sebelumnya.
    if (status === 'cancelled') {
      const del = await pool.query(
        `DELETE FROM focus_sessions
         WHERE id = $1 AND user_id = $2
         RETURNING *`,
        [id, userId]
      );

      if (del.rowCount === 0) {
        return res.status(404).json({
          message: 'Sesi tidak ditemukan',
        });
      }

      return res.json({
        message: 'Sesi dibatalkan',
        data: del.rows[0],
      });
    }

    // Hanya sesi yang belum selesai yang boleh diproses.
    const result = await pool.query(
      `UPDATE focus_sessions
       SET ended_at = NOW()
       WHERE id = $1
         AND user_id = $2
         AND ended_at IS NULL
       RETURNING *`,
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Sesi tidak ditemukan atau sudah selesai',
      });
    }

    const session = result.rows[0];

    // Fokus selesai: ubah tugas menjadi done.
    if (session.session_type === 'focus' && session.task_id) {
      const taskResult = await pool.query(
        `UPDATE tasks
         SET status = 'done', updated_at = NOW()
         WHERE id = $1
           AND user_id = $2
           AND status IS DISTINCT FROM 'done'
         RETURNING id, title`,
        [session.task_id, userId]
      );

      // Notifikasi hanya jika tugas benar-benar baru berubah menjadi done.
      if (taskResult.rowCount > 0) {
        const task = taskResult.rows[0];

        try {
          await createNotification({
            userId,
            title: 'Yeay, tugas selesai! 🎉',
            message: `Kamu berhasil menyelesaikan "${task.title}". Kerja bagus, jangan lupa istirahat ya!`,
            type: 'task_completed',
            url: '/',
            dedupeKey: `task_completed:${task.id}:${session.id}`,
            sendPush: false,
          });
        } catch (notificationError) {
          // Kegagalan notifikasi tidak membatalkan penyelesaian sesi.
          console.error(
            'TASK COMPLETION NOTIFICATION ERROR:',
            notificationError
          );
        }
      }
    }

    return res.json({
      message: 'Sesi selesai',
      data: session,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: 'Gagal memperbarui sesi',
      error: err.message,
    });
  }
};


// Ambil riwayat sesi fokus
export const getSessionHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 10 } = req.query;

    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const result = await pool.query(
      `SELECT
        s.id,
        s.user_id,
        s.task_id,
        t.title AS task_title,
        s.session_type,
        s.duration_task,
        s.started_at,
        s.ended_at
      FROM focus_sessions s
      LEFT JOIN tasks t ON t.id = s.task_id
      WHERE s.user_id = $1
      ORDER BY s.started_at DESC
      LIMIT $2`,
      [userId, safeLimit]
    );

    return res.json({
      data: result.rows,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: 'Gagal mengambil riwayat sesi',
      error: err.message,
    });
  }
};

// Ambil semua tugas + sesi terbaru + perhitungan break
export const getTasksWithSessionAndBreaks = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT
        t.id,
        t.user_id,
        t.title,
        t.description,
        t.duration_task AS task_duration_minutes,
        t.deadline,
        t.status,
        t.created_at,
        t.updated_at,
        latest_session.id AS session_id,
        latest_session.duration_task AS session_duration_minutes,
        latest_session.session_type,
        latest_session.started_at,
        latest_session.ended_at
      FROM tasks t
      LEFT JOIN LATERAL (
        SELECT
          id,
          duration_task,
          session_type,
          started_at,
          ended_at
        FROM focus_sessions fs
        WHERE fs.task_id = t.id
          AND fs.user_id = t.user_id
        ORDER BY fs.started_at DESC
        LIMIT 1
      ) latest_session ON true
      WHERE t.user_id = $1
      ORDER BY t.deadline ASC NULLS LAST, t.created_at DESC`,
      [userId]
    );

    const pendingTasks = [];
    const completedTasks = [];

    const enrichedTasks = result.rows.map((row) => {
      const activeDurationMinutes =
        row.session_duration_minutes ?? row.task_duration_minutes ?? 0;

      const breakPlan = calculateSessionBreaks(activeDurationMinutes);

      const isDone = row.status === 'done' || row.status === 'completed';

      const item = {
        ...row,
        duration_minutes: activeDurationMinutes,
        break_plan: breakPlan,
      };

      if (isDone) {
        completedTasks.push(item);
      } else {
        pendingTasks.push(item);
      }

      return item;
    });

    return res.json({
      data: enrichedTasks,
      grouped: {
        pending: pendingTasks,
        completed: completedTasks,
      },
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: 'Gagal mengambil data tugas dan sesi',
      error: err.message,
    });
  }
};