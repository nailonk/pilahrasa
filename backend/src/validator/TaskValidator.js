import Joi from 'joi';

export function parseDeadline(deadlineDate, deadlineTime, offset = '+07:00') {
  if (!deadlineDate && !deadlineTime) {
    return { value: null, error: null };
  }

  if (!deadlineDate) {
    return {
      value: null,
      error: 'deadline_date (YYYY-MM-DD) wajib diisi jika menyertakan waktu',
    };
  }

  let cleanTime = '23:59:00';
  if (deadlineTime) {
    cleanTime = deadlineTime.length === 5 ? `${deadlineTime}:00` : deadlineTime;
  }

  const combined = new Date(`${deadlineDate}T${cleanTime}${offset}`);
  if (Number.isNaN(combined.getTime())) {
    return {
      value: null,
      error: 'Tanggal atau waktu deadline tidak valid',
    };
  }

  return { value: combined.toISOString(), error: null };
}

const durationUnitSchema = Joi.string()
  .trim()
  .insensitive()
  .valid('jam', 'menit', 'hour', 'hours', 'minute', 'minutes')
  .default('menit')
  .optional();

export const addTaskSchema = Joi.object({
  user_id: Joi.alternatives().try(Joi.number().integer().positive(), Joi.string().trim().min(1)).required(),
  title: Joi.string().trim().min(1).max(255).required(),
  description: Joi.string().trim().allow('', null).optional(),
  duration_task: Joi.number().min(0).allow(null, '').optional(),
  duration_unit: durationUnitSchema,
  deadline_date: Joi.string()
    .trim()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .allow('', null)
    .optional()
    .messages({
      'string.pattern.base': 'Format deadline_date harus YYYY-MM-DD',
    }),
  deadline_time: Joi.string()
    .trim()
    .pattern(/^\d{2}:\d{2}(?::\d{2})?$/)
    .allow('', null)
    .optional()
    .messages({
      'string.pattern.base': 'Format deadline_time harus HH:mm atau HH:mm:ss',
    }),
});

export const getTasksQuerySchema = Joi.object({
  user_id: Joi.alternatives().try(Joi.number().integer().positive(), Joi.string().trim().min(1)).required(),
  status: Joi.string().valid('all', 'pending', 'done').optional(),
  search: Joi.string().trim().allow('', null).optional(),
});

export const updateTaskStatusSchema = Joi.object({
  status: Joi.string().valid('pending', 'done').required().messages({
    'any.only': "Status hanya boleh 'pending' atau 'done'",
  }),
});

export const updateTaskSchema = Joi.object({
  title: Joi.string().trim().min(1).max(255).optional(),
  description: Joi.string().trim().allow('', null).optional(),
  duration_task: Joi.number().min(0).allow(null, '').optional(),
  duration_unit: durationUnitSchema,
  deadline_date: Joi.string()
    .trim()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .allow('', null)
    .optional()
    .messages({
      'string.pattern.base': 'Format deadline_date harus YYYY-MM-DD',
    }),
  deadline_time: Joi.string()
    .trim()
    .pattern(/^\d{2}:\d{2}(?::\d{2})?$/)
    .allow('', null)
    .optional()
    .messages({
      'string.pattern.base': 'Format deadline_time harus HH:mm atau HH:mm:ss',
    }),
  status: Joi.string().valid('pending', 'done').optional().messages({
    'any.only': "Status hanya boleh 'pending' atau 'done'",
  }),
}).min(1);