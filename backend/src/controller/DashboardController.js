import pool from '../config/db.js';
import { syncTaskToGoogleCalendar } from '../services/GoogleCalendarService.js';

const DAY_MS = 24 * 60 * 60 * 1000;

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseDeadlineMs(task) {
  const rawSource = task.raw_deadline ?? task.rawDeadline ?? task.deadline;
  if (!rawSource) return null;

  if (rawSource instanceof Date) {
    const ms = rawSource.getTime();
    return Number.isNaN(ms) ? null : ms;
  }

  const str = String(rawSource).trim();
  if (!str) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[,\s]+(\d{2}):(\d{2}))?/.exec(str);
  if (match) {
    const [, y, m, d, hh = '23', mm = '59'] = match;
    const localMs = new Date(+y, +m - 1, +d, +hh, +mm).getTime();
    return Number.isNaN(localMs) ? null : localMs;
  }

  const isoMs = new Date(str).getTime();
  return Number.isNaN(isoMs) ? null : isoMs;
}

function getUrgencyLabel(task, nowMs = Date.now()) {
  const deadlineMs = parseDeadlineMs(task);
  if (deadlineMs === null) return null;

  const diff = deadlineMs - nowMs;
  if (diff < 0) return 'Terlambat';
  if (diff <= DAY_MS) return 'Sangat Mendesak';
  if (diff <= 3 * DAY_MS) return 'Mendesak';
  if (diff <= 7 * DAY_MS) return 'Sedang';
  return 'Rendah';
}

function formatFocusDuration(totalMinutes = 0) {
  const safeMinutes = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;
  return `${hours}j ${minutes}m`;
}

function formatDeadlineWib(deadline) {
  if (!deadline) return 'Belum ada deadline';

  const dateObj = deadline instanceof Date ? deadline : new Date(deadline);
  if (Number.isNaN(dateObj.getTime())) {
    return String(deadline);
  }

  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(dateObj)
    .replace(/\./g, ':');
}

function toWibDateKey(value) {
  if (!value) return null;

  if (typeof value === 'string') {
    const dateOnly = /^(\d{4}-\d{2}-\d{2})$/.exec(value.trim());
    if (dateOnly) return dateOnly[1];
  }

  const dateObj = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dateObj.getTime())) return null;

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(dateObj);

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;

  return year && month && day ? `${year}-${month}-${day}` : null;
}

function toWibTime(value) {
  if (!value) return '';

  const dateObj = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dateObj.getTime())) return '';

  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(dateObj)
    .replace(/\./g, ':');
}

function getRowDurationMinutes(row) {
  const rawDuration = row.duration_task ?? row.durationMinutes ?? row.duration_minutes;
  if (rawDuration === null || rawDuration === undefined || rawDuration === '') {
    return 0;
  }
  const parsed = Number(rawDuration);
  return Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
}

function mapTaskForWidget(row) {
  const rawDuration = row.duration_task ?? row.durationMinutes ?? row.duration_minutes;
  const durationMinutes =
    rawDuration !== null && rawDuration !== undefined && rawDuration !== ''
      ? Number(rawDuration)
      : null;

  const isCompleted = row.status === 'done' || Boolean(row.completed);

  return {
    id: row.id,
    title: row.title,
    status: row.status || (isCompleted ? 'done' : 'pending'),
    completed: isCompleted,
    durationMinutes,
    duration: durationMinutes !== null ? `${durationMinutes} menit` : '-',
    deadline: formatDeadlineWib(row.deadline),
    rawDeadline: row.deadline || null,
  };
}

export async function getDashboardSummary(req, res) {
  try {
    const userId = req.user?.id;

    const taskQuery = userId
      ? `SELECT id, title, status, duration_task, deadline, created_at
         FROM tasks
         WHERE user_id = $1
         ORDER BY created_at DESC, id DESC`
      : `SELECT id, title, status, duration_task, deadline, created_at
         FROM tasks
         ORDER BY created_at DESC, id DESC`;

    const taskParams = userId ? [userId] : [];
    const { rows: rawTasks } = await pool.query(taskQuery, taskParams);

    const tasks = rawTasks.map(mapTaskForWidget);
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const pendingTasks = totalTasks - completedTasks;

    // Jumlahkan seluruh durasi task di todolist (dalam menit)
    const totalFocusMinutes = rawTasks.reduce(
      (sum, row) => sum + getRowDurationMinutes(row),
      0
    );

    const nowMs = Date.now();
    const upcomingTasks = tasks
      .filter(task => !task.completed)
      .map(task => ({
        ...task,
        urgency: getUrgencyLabel(task, nowMs),
        _deadlineMs: parseDeadlineMs(task),
      }))
      .sort((a, b) => {
        if (a._deadlineMs === null && b._deadlineMs === null) return 0;
        if (a._deadlineMs === null) return 1;
        if (b._deadlineMs === null) return -1;
        return a._deadlineMs - b._deadlineMs;
      })
      .slice(0, 4)
      .map(({ _deadlineMs, ...rest }) => rest);

    return res.status(200).json({
      stats: {
        total: totalTasks,
        completed: completedTasks,
        pending: pendingTasks,
        focusDuration: formatFocusDuration(totalFocusMinutes),
        focusMinutes: totalFocusMinutes,
      },
      recentTasks: tasks.slice(0, 4),
      upcomingTasks,
    });
  } catch (error) {
    console.error('Error getDashboardSummary:', error);
    return res.status(500).json({
      message: 'Gagal memuat data dashboard.',
    });
  }
}

export async function toggleDashboardTask(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const query = userId
      ? `UPDATE tasks
         SET
           status = CASE
             WHEN status = 'done' THEN 'pending'
             ELSE 'done'
           END,
           updated_at = NOW()
         WHERE id = $1 AND user_id = $2
         RETURNING id, title, status, duration_task, deadline, created_at`
      : `UPDATE tasks
         SET
           status = CASE
             WHEN status = 'done' THEN 'pending'
             ELSE 'done'
           END,
           updated_at = NOW()
         WHERE id = $1
         RETURNING id, title, status, duration_task, deadline, created_at`;

    const params = userId ? [id, userId] : [id];
    const { rows } = await pool.query(query, params);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan.' });
    }

    return res.status(200).json({
      task: mapTaskForWidget(rows[0]),
    });
  } catch (error) {
    console.error('Error toggleDashboardTask:', error);
    return res.status(500).json({
      message: 'Gagal mengubah status tugas.',
    });
  }
}

// Mengambil maksimal 4 tugas untuk widget TaskList di dashboard
export const getDashboardTaskList = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT
         id,
         title,
         status,
         duration_task,
         deadline,
         created_at
       FROM tasks
       WHERE user_id = $1
       ORDER BY deadline ASC NULLS LAST, created_at DESC
       LIMIT 4`,
      [userId]
    );

    const tasks = result.rows.map(mapTaskForWidget);

    return res.json({
      data: tasks,
    });
  } catch (err) {
    console.error('GET DASHBOARD TASK LIST ERROR:', err);
    return res.status(500).json({
      message: 'Gagal mengambil daftar tugas dashboard',
      error: err.message,
    });
  }
};

// Toggle status pending/done tugas langsung dari TaskList dashboard
export const toggleDashboardTaskList = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        message: 'Format id tugas tidak valid',
      });
    }

    const result = await pool.query(
      `UPDATE tasks
       SET
         status = CASE
           WHEN status = 'done' THEN 'pending'
           ELSE 'done'
         END,
         updated_at = NOW()
       WHERE id = $1 AND user_id = $2
       RETURNING id, title, status, duration_task, deadline, created_at`,
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Tugas tidak ditemukan',
      });
    }

    let calendarSync = {
      success: false,
      message: 'Sinkronisasi Google Calendar belum dilakukan.',
    };

    try {
      calendarSync = await syncTaskToGoogleCalendar(userId, id);
    } catch (syncError) {
      console.error('DASHBOARD TOGGLE CALENDAR SYNC ERROR:', syncError);
      calendarSync = {
        success: false,
        message: syncError.message,
      };
    }

    const updatedResult = await pool.query(
      `SELECT id, title, status, duration_task, deadline, created_at
       FROM tasks
       WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    const finalRow = updatedResult.rows[0] || result.rows[0];

    return res.json({
      message: 'Status tugas diperbarui',
      data: mapTaskForWidget(finalRow),
      calendarSync,
    });
  } catch (err) {
    console.error('TOGGLE DASHBOARD TASK LIST ERROR:', err);
    return res.status(500).json({
      message: 'Gagal memperbarui status tugas',
      error: err.message,
    });
  }
};

// Mengambil penanda tugas aktif per tanggal untuk kalender dashboard
export async function getDashboardCalendar(req, res) {
  try {
    const userId = req.user?.id;
    const now = new Date();
    const year = Number(req.query.year) || now.getFullYear();
    const month = Number(req.query.month) || now.getMonth() + 1;

    const monthStartStr = `${year}-${String(month).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const monthEndStr = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    const query = userId
      ? `SELECT id, title, status, duration_task, deadline, created_at
         FROM tasks
         WHERE user_id = $1
           AND status <> 'done'
           AND deadline IS NOT NULL
         ORDER BY deadline ASC, created_at DESC`
      : `SELECT id, title, status, duration_task, deadline, created_at
         FROM tasks
         WHERE status <> 'done'
           AND deadline IS NOT NULL
         ORDER BY deadline ASC, created_at DESC`;

    const params = userId ? [userId] : [];
    const { rows } = await pool.query(query, params);

    const eventsByDate = {};

    for (const row of rows) {
      const dateKey = toWibDateKey(row.deadline);
      if (!dateKey) continue;

      if (dateKey < monthStartStr || dateKey > monthEndStr) continue;

      if (!eventsByDate[dateKey]) {
        eventsByDate[dateKey] = [];
      }

      eventsByDate[dateKey].push({
        id: row.id,
        title: row.title,
        time: toWibTime(row.deadline),
        type: 'task',
      });
    }

    return res.status(200).json({
      year,
      month,
      eventsByDate,
    });
  } catch (error) {
    console.error('Error getDashboardCalendar:', error);
    return res.status(500).json({
      message: 'Gagal memuat data kalender dashboard.',
    });
  }
}