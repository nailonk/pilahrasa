import pool from '../config/db.js';
import {
  addTaskSchema,
  getTasksQuerySchema,
  parseDeadline,
  updateTaskStatusSchema,
  updateTaskSchema,
} from '../validator/TaskValidator.js';

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const toMinutes = (duration, unit = 'menit') => {
  if (duration === '' || duration === null || duration === undefined) {
    return null;
  }

  const num = Number(duration);
  if (Number.isNaN(num)) {
    return null;
  }

  const normalizedUnit = String(unit || 'menit').trim().toLowerCase();
  if (normalizedUnit === 'jam' || normalizedUnit === 'hour' || normalizedUnit === 'hours') {
    return Math.round(num * 60);
  }

  return Math.round(num);
};

export const addTask = async (req, res) => {
  try {
    const { error, value } = addTaskSchema.validate(req.body, {
      abortEarly: true,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { value: parsedDeadline, error: deadlineError } = parseDeadline(
      value.deadline_date || null,
      value.deadline_time || null
    );

    if (deadlineError) {
      return res.status(400).json({ message: deadlineError });
    }

    const parsedDuration = toMinutes(value.duration_task, value.duration_unit);

    const result = await pool.query(
      `INSERT INTO tasks (
         user_id, title, description, duration_task, deadline, status, created_at, updated_at
       )
       VALUES ($1, $2, $3, $4, $5, 'pending', NOW(), NOW())
       RETURNING *`,
      [
        value.user_id,
        value.title,
        value.description || null,
        parsedDuration,
        parsedDeadline,
      ]
    );

    res.status(201).json({
      message: 'Tugas berhasil ditambahkan',
      data: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menambahkan tugas', error: err.message });
  }
};

// get all tugas
export const getTasks = async (req, res) => {
  try {
    const { error, value } = getTasksQuerySchema.validate(req.query, {
      abortEarly: true,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const conditions = ['user_id = $1'];
    const values = [value.user_id];

    if (value.status && value.status !== 'all') {
      values.push(value.status);
      conditions.push(`status = $${values.length}`);
    }

    if (value.search) {
      values.push(`%${value.search}%`);
      conditions.push(`(title ILIKE $${values.length} OR description ILIKE $${values.length})`);
    }

    const result = await pool.query(
      `SELECT * FROM tasks
       WHERE ${conditions.join(' AND ')}
       ORDER BY deadline ASC NULLS LAST, created_at DESC`,
      values
    );

    res.json({ data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil daftar tugas', error: err.message });
  }
};

// Update status
export const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({ message: 'Format id tugas tidak valid' });
    }

    const { error, value } = updateTaskStatusSchema.validate(req.body, {
      abortEarly: true,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const result = await pool.query(
      `UPDATE tasks
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [value.status, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan' });
    }

    res.json({
      message: 'Status tugas berhasil diperbarui',
      data: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memperbarui status tugas', error: err.message });
  }
};

// Update task
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({ message: 'Format id tugas tidak valid' });
    }

    const { error, value } = updateTaskSchema.validate(req.body, {
      abortEarly: true,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const existingResult = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);
    if (existingResult.rowCount === 0) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan' });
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
      const parsedDuration = toMinutes(value.duration_task, value.duration_unit);
      values.push(parsedDuration);
      updates.push(`duration_task = $${values.length}`);
    }

    if (value.deadline_date !== undefined || value.deadline_time !== undefined) {
      const hasDateInput = value.deadline_date !== undefined;
      const hasTimeInput = value.deadline_time !== undefined;

      if (!hasDateInput && hasTimeInput && !existingTask.deadline) {
        return res.status(400).json({
          message: 'deadline_date (YYYY-MM-DD) wajib diisi jika tugas belum punya deadline',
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

      const dateToUse = hasDateInput ? value.deadline_date || null : fallbackDate;
      const timeToUse = hasTimeInput ? value.deadline_time || null : null;

      const { value: parsedDeadline, error: deadlineError } = parseDeadline(
        dateToUse,
        timeToUse
      );

      if (deadlineError) {
        return res.status(400).json({ message: deadlineError });
      }

      values.push(parsedDeadline);
      updates.push(`deadline = $${values.length}`);
    }

    if (value.status !== undefined) {
      values.push(value.status);
      updates.push(`status = $${values.length}`);
    }

    updates.push('updated_at = NOW()');
    values.push(id);

    const result = await pool.query(
      `UPDATE tasks
       SET ${updates.join(', ')}
       WHERE id = $${values.length}
       RETURNING *`,
      values
    );

    res.json({
      message: 'Tugas berhasil diperbarui',
      data: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memperbarui tugas', error: err.message });
  }
};

// Delete task
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({ message: 'Format id tugas tidak valid' });
    }

    const result = await pool.query(
      'DELETE FROM tasks WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan' });
    }

    res.json({
      message: 'Tugas berhasil dihapus',
      data: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menghapus tugas', error: err.message });
  }
};