
import pool from '../config/db.js';

import {
  addTaskSchema,
  getTasksQuerySchema,
  parseDeadline,
  updateTaskSchema,
} from '../validator/TaskValidator.js';

import {
  syncTaskToGoogleCalendar,
  deleteGoogleCalendarEvent,
} from '../services/GoogleCalendarService.js';

import { createNotification } from '../services/NotificationService.js';

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const toMinutes = (duration, unit = 'menit') => {
  if (
    duration === '' ||
    duration === null ||
    duration === undefined
  ) {
    return null;
  }

  const num = Number(duration);

  if (Number.isNaN(num)) {
    return null;
  }

  const normalizedUnit = String(unit || 'menit')
    .trim()
    .toLowerCase();

  if (
    normalizedUnit === 'jam' ||
    normalizedUnit === 'hour' ||
    normalizedUnit === 'hours'
  ) {
    return Math.round(num * 60);
  }

  return Math.round(num);
};

const syncAndGetTask = async (userId, taskId) => {
  const syncResult = await syncTaskToGoogleCalendar(
    userId,
    taskId
  );

  const result = await pool.query(
    `SELECT *
     FROM tasks
     WHERE id = $1 AND user_id = $2`,
    [taskId, userId]
  );

  return {
    task: result.rows[0],
    syncResult,
  };
};

const notifyTaskCompleted = async (userId, task) => {
  try {
    await createNotification({
      userId,
      title: 'Kerja bagus! 🎉',
      message: `Kamu berhasil menyelesaikan tugas "${task.title}". Satu langkah lebih dekat dengan targetmu!`,
      type: 'productivity',
      url: '/',
      sendPush: true,
      dedupeKey: `task_completed:${task.id}`,
    });
  } catch (error) {
    console.error(
      'TASK COMPLETED NOTIFICATION ERROR:',
      error
    );
  }
};

const notifyProductivityMilestone = async (userId) => {
  try {
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());

    const result = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM tasks
       WHERE user_id = $1
         AND status = 'done'
         AND (updated_at AT TIME ZONE 'Asia/Jakarta')::date = $2::date`,
      [userId, today]
    );

    const completedTasks = result.rows[0].total;

    if (completedTasks >= 3) {
      await createNotification({
        userId,
        title: 'Produktif banget hari ini! 🚀',
        message:
          'Kamu sudah menyelesaikan 3 tugas hari ini. Pertahankan semangatmu!',
        type: 'productivity',
        url: '/',
        sendPush: true,
        dedupeKey: `productivity_milestone:3:${today}`,
      });
    }
  } catch (error) {
    console.error(
      'PRODUCTIVITY MILESTONE NOTIFICATION ERROR:',
      error
    );
  }
};

export const addTask = async (req, res) => {
  try {
    const userId = req.user.id;

    const { error, value } = addTaskSchema.validate(req.body, {
      abortEarly: true,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({
        message: error.details[0].message,
      });
    }

    const {
      value: parsedDeadline,
      error: deadlineError,
    } = parseDeadline(
      value.deadline_date || null,
      value.deadline_time || null
    );

    if (deadlineError) {
      return res.status(400).json({
        message: deadlineError,
      });
    }

    const parsedDuration = toMinutes(
      value.duration_task,
      value.duration_unit
    );

    const result = await pool.query(
      `INSERT INTO tasks (
        user_id,
        title,
        description,
        duration_task,
        deadline,
        status,
        created_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, 'pending', NOW(), NOW())
      RETURNING *`,
      [
        userId,
        value.title,
        value.description || null,
        parsedDuration,
        parsedDeadline,
      ]
    );

    const insertedTask = result.rows[0];

    let syncResult = {
      success: false,
      message: 'Sinkronisasi Google Calendar belum dilakukan.',
    };

    try {
      syncResult = await syncTaskToGoogleCalendar(
        userId,
        insertedTask.id
      );
    } catch (syncError) {
      console.error(
        'ADD TASK - CALENDAR SYNC ERROR:',
        syncError
      );

      syncResult = {
        success: false,
        message: syncError.message,
      };
    }

    let finalTask = insertedTask;

    try {
      const latestResult = await pool.query(
        `SELECT *
         FROM tasks
         WHERE id = $1 AND user_id = $2`,
        [insertedTask.id, userId]
      );

      if (latestResult.rows.length > 0) {
        finalTask = latestResult.rows[0];
      }
    } catch (selectError) {
      console.error(
        'ADD TASK - FETCH UPDATED TASK ERROR:',
        selectError
      );
    }

    return res.status(201).json({
      message: 'Tugas berhasil ditambahkan',
      data: finalTask,
      calendarSync: syncResult,
    });
  } catch (err) {
    console.error('ADD TASK ERROR:', err);

    return res.status(500).json({
      message: 'Gagal menambahkan tugas',
      error: err.message,
    });
  }
};

export const getTasks = async (req, res) => {
  try {
    const { error, value } = getTasksQuerySchema.validate(
      req.query,
      {
        abortEarly: true,
        stripUnknown: true,
      }
    );

    if (error) {
      return res.status(400).json({
        message: error.details[0].message,
      });
    }

    const userId = req.user.id;

    const conditions = ['user_id = $1'];
    const values = [userId];

    if (value.status && value.status !== 'all') {
      values.push(value.status);
      conditions.push(`status = $${values.length}`);
    }

    if (value.search) {
      values.push(`%${value.search}%`);

      conditions.push(
        `(title ILIKE $${values.length}
        OR description ILIKE $${values.length})`
      );
    }

    const result = await pool.query(
      `SELECT *
       FROM tasks
       WHERE ${conditions.join(' AND ')}
       ORDER BY deadline ASC NULLS LAST, created_at DESC`,
      values
    );

    return res.json({
      data: result.rows,
    });
  } catch (err) {
    console.error('GET TASKS ERROR:', err);

    return res.status(500).json({
      message: 'Gagal mengambil daftar tugas',
      error: err.message,
    });
  }
};


export const updateTaskStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { status } = req.body;

    console.log('TOGGLE TASK REQUEST:', {
      id,
      status,
      userId,
    });

    // Validasi ID
    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        message: 'Format id tugas tidak valid',
      });
    }

    // Validasi status
    if (!['pending', 'done'].includes(status)) {
      return res.status(400).json({
        message: "Status hanya boleh 'pending' atau 'done'",
      });
    }

    // Periksa kepemilikan tugas
    const existingResult = await pool.query(
      `SELECT *
       FROM tasks
       WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (existingResult.rowCount === 0) {
      return res.status(404).json({
        message: 'Tugas tidak ditemukan',
      });
    }

    const previousTask = existingResult.rows[0];

    // Update status di database
    const result = await pool.query(
      `UPDATE tasks
       SET status = $1,
           updated_at = NOW()
       WHERE id = $2 AND user_id = $3
       RETURNING *`,
      [status, id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Tugas tidak ditemukan',
      });
    }

    let updatedTask = result.rows[0];

    console.log('TASK STATUS UPDATED:', {
      id,
      status: updatedTask.status,
    });

    // Notifikasi hanya ketika tugas berubah menjadi selesai
    if (
      previousTask.status !== 'done' &&
      updatedTask.status === 'done'
    ) {
      await notifyTaskCompleted(userId, updatedTask);
      await notifyProductivityMilestone(userId);
    }

    // Sinkronisasi Google Calendar bersifat best-effort.
    // Kegagalannya tidak boleh membatalkan update tugas.
    let syncResult = {
      success: false,
      message: 'Sinkronisasi Google Calendar belum dilakukan.',
    };

    try {
      syncResult = await syncTaskToGoogleCalendar(
        userId,
        id
      );

      console.log('TASK CALENDAR SYNC:', syncResult);
    } catch (syncError) {
      console.error(
        'TOGGLE TASK CALENDAR SYNC ERROR:',
        syncError
      );

      syncResult = {
        success: false,
        message: syncError.message,
      };
    }

    // Ambil data terbaru setelah proses sinkronisasi
    try {
      const latestResult = await pool.query(
        `SELECT *
         FROM tasks
         WHERE id = $1 AND user_id = $2`,
        [id, userId]
      );

      if (latestResult.rowCount > 0) {
        updatedTask = latestResult.rows[0];
      }
    } catch (selectError) {
      console.error(
        'TOGGLE TASK FETCH ERROR:',
        selectError
      );
    }

    return res.status(200).json({
      message: 'Status tugas berhasil diperbarui',
      data: updatedTask,
      calendarSync: syncResult,
    });

  } catch (err) {
    console.error('UPDATE TASK STATUS ERROR:', err);

    return res.status(500).json({
      message: 'Gagal memperbarui status tugas',
      error: err.message,
    });
  }
};


export const updateTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        message: 'Format id tugas tidak valid',
      });
    }

    const { error, value } = updateTaskSchema.validate(
      req.body,
      {
        abortEarly: true,
        stripUnknown: true,
      }
    );

    if (error) {
      return res.status(400).json({
        message: error.details[0].message,
      });
    }

    const existingResult = await pool.query(
      `SELECT *
       FROM tasks
       WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (existingResult.rowCount === 0) {
      return res.status(404).json({
        message: 'Tugas tidak ditemukan',
      });
    }

    const existingTask = existingResult.rows[0];

    const updates = [];
    const values = [];

    if (value.title !== undefined) {
      values.push(value.title);
      updates.push(`title = $${values.length}`);
    }

    if (value.description !== undefined) {
      values.push(value.description || null);
      updates.push(`description = $${values.length}`);
    }

    if (value.duration_task !== undefined) {
      const parsedDuration = toMinutes(
        value.duration_task,
        value.duration_unit
      );

      values.push(parsedDuration);
      updates.push(`duration_task = $${values.length}`);
    }

    if (
      value.deadline_date !== undefined ||
      value.deadline_time !== undefined
    ) {
      const hasDateInput =
        value.deadline_date !== undefined;

      const hasTimeInput =
        value.deadline_time !== undefined;

      if (!hasDateInput && hasTimeInput && !existingTask.deadline) {
        return res.status(400).json({
          message:
            'deadline_date (YYYY-MM-DD) wajib diisi jika tugas belum punya deadline',
        });
      }

      const fallbackDate = existingTask.deadline
        ? new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Jakarta',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          }).format(new Date(existingTask.deadline))
        : null;

      const dateToUse = hasDateInput
        ? value.deadline_date || null
        : fallbackDate;

      const timeToUse = hasTimeInput
        ? value.deadline_time || null
        : null;

      const {
        value: parsedDeadline,
        error: deadlineError,
      } = parseDeadline(dateToUse, timeToUse);

      if (deadlineError) {
        return res.status(400).json({
          message: deadlineError,
        });
      }

      values.push(parsedDeadline);
      updates.push(`deadline = $${values.length}`);
    }

    if (value.status !== undefined) {
      if (!['pending', 'done'].includes(value.status)) {
        return res.status(400).json({
          message: "Status hanya boleh 'pending' atau 'done'",
        });
      }

      values.push(value.status);
      updates.push(`status = $${values.length}`);
    }

    updates.push('updated_at = NOW()');

    values.push(id);
    const taskIdPosition = values.length;

    values.push(userId);
    const userIdPosition = values.length;

    const result = await pool.query(
      `UPDATE tasks
       SET ${updates.join(', ')}
       WHERE id = $${taskIdPosition}
       AND user_id = $${userIdPosition}
       RETURNING *`,
      values
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Tugas tidak ditemukan',
      });
    }

    if (
      existingTask.status !== 'done' &&
      result.rows[0].status === 'done'
    ) {
      await notifyTaskCompleted(userId, result.rows[0]);
      await notifyProductivityMilestone(userId);
    }

    const { task, syncResult } = await syncAndGetTask(
      userId,
      id
    );

    return res.json({
      message: 'Tugas berhasil diperbarui',
      data: task,
      calendarSync: syncResult,
    });
  } catch (err) {
    console.error('UPDATE TASK ERROR:', err);

    return res.status(500).json({
      message: 'Gagal memperbarui tugas',
      error: err.message,
    });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        message: 'Format id tugas tidak valid',
      });
    }

    const result = await pool.query(
      `DELETE FROM tasks
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Tugas tidak ditemukan',
      });
    }

    const deletedTask = result.rows[0];

    let calendarSync = {
      success: true,
      message: 'Tidak ada event Calendar yang perlu dihapus.',
    };

    if (deletedTask.google_event_id) {
      try {
        calendarSync = await deleteGoogleCalendarEvent(
          userId,
          deletedTask.google_event_id
        );
      } catch (calendarError) {
        console.error(
          'Gagal menghapus event Google Calendar:',
          calendarError.message
        );

        calendarSync = {
          success: false,
          message:
            'Task terhapus, tetapi event Google Calendar gagal dihapus.',
        };
      }
    }

    return res.json({
      message: 'Tugas berhasil dihapus',
      data: deletedTask,
      calendarSync,
    });
  } catch (err) {
    console.error('DELETE TASK ERROR:', err);

    return res.status(500).json({
      message: 'Gagal menghapus tugas',
      error: err.message,
    });
  }
};
