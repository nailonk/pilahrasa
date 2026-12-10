
import pool from '../config/db.js';

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Rumus penentuan short break & long break di backend
export function calculateSessionBreaks(rawDurationMinutes) {
  const duration = Math.max(0, Math.round(Number(rawDurationMinutes) || 0));

  if (duration === 0) {
    return {
      sessionDurationMinutes: 0,
      shortBreakMinutes: 0,
      shortBreakCount: 0,
      shortBreakTriggers: [],
      longBreakMinutes: 0,
      totalBreakMinutes: 0,
      timeline: [],
    };
  }

  const shortBreakDuration = 5;
  const shortBreakTriggers = [];

  if (duration >= 30) {
    for (let minute = 30; minute < duration; minute += 30) {
      shortBreakTriggers.push(minute);
    }
  }

  const shortBreakCount = shortBreakTriggers.length;
  const totalShortBreakMinutes = shortBreakCount * shortBreakDuration;

  const longBreakMinutes = Math.min(
    30,
    Math.max(10, 10 + Math.floor(duration / 30) * 5)
  );

  const timeline = [];

  if (shortBreakTriggers.length === 0) {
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
    shortBreakMinutes: shortBreakDuration,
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

    const result = await pool.query(
      `INSERT INTO focus_sessions (
        user_id,
        task_id,
        session_type,
        duration_task,
        status,
        started_at
      )
      VALUES ($1, $2, $3, $4, 'running', NOW())
      RETURNING *`,
      [userId, task_id, session_type, Math.round(durationToUse)]
    );

    const breakPlan = calculateSessionBreaks(
      result.rows[0].duration_task
    );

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

    // Sesi hanya bisa diperbarui oleh pemiliknya
    const result = await pool.query(
      `UPDATE focus_sessions
       SET status = $1, ended_at = NOW()
       WHERE id = $2 AND user_id = $3
       RETURNING *`,
      [status, id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Sesi tidak ditemukan',
      });
    }

    return res.json({
      message: status === 'completed'
        ? 'Sesi selesai'
        : 'Sesi dibatalkan',
      data: result.rows[0],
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

    const safeLimit = Math.min(
      Math.max(Number(limit) || 10, 1),
      100
    );

    const result = await pool.query(
      `SELECT
        s.id,
        s.user_id,
        s.task_id,
        t.title AS task_title,
        s.session_type,
        s.duration_task,
        s.status,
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
        latest_session.status AS session_status,
        latest_session.started_at,
        latest_session.ended_at
      FROM tasks t
      LEFT JOIN LATERAL (
        SELECT
          id,
          duration_task,
          session_type,
          status,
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
        row.session_duration_minutes ??
        row.task_duration_minutes ??
        0;

      const breakPlan = calculateSessionBreaks(
        activeDurationMinutes
      );

      const isDone =
        row.status === 'done' ||
        row.status === 'completed';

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
