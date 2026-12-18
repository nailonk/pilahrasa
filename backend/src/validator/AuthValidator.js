import Joi from 'joi';

const emailRule = Joi.string()
  .trim()
  .lowercase()
  .email({ tlds: { allow: false } })
  .max(254)
  .required()
  .messages({
    'string.empty': 'Email wajib diisi.',
    'string.email': 'Format email tidak valid.',
    'string.max': 'Email terlalu panjang.',
    'any.required': 'Email wajib diisi.',
  });

const fullNameRule = Joi.string()
  .trim()
  .min(2)
  .max(100)
  .required()
  .messages({
    'string.empty': 'Nama lengkap wajib diisi.',
    'string.min': 'Nama lengkap minimal 2 karakter.',
    'string.max': 'Nama lengkap maksimal 100 karakter.',
    'any.required': 'Nama lengkap wajib diisi.',
  });


export const registerSchema = Joi.object({
  fullName: fullNameRule,
  email: emailRule,
  password: Joi.string().min(8).max(72).required().messages({
    'string.empty': 'Password wajib diisi.',
    'string.min': 'Password minimal 8 karakter.',
    'string.max': 'Password maksimal 72 karakter.',
    'any.required': 'Password wajib diisi.',
  }),
  // .strip() = divalidasi, tapi tidak ikut dikirim ke controller
  confirmPassword: Joi.any().valid(Joi.ref('password')).required().strip().messages({
    'any.only': 'Konfirmasi password tidak sama.',
    'any.required': 'Konfirmasi password wajib diisi.',
  }),
  acceptTerms: Joi.boolean().valid(true).required().strip().messages({
    'any.only': 'Kamu harus menyetujui Syarat dan Ketentuan.',
    'any.required': 'Kamu harus menyetujui Syarat dan Ketentuan.',
  }),
});

export const loginSchema = Joi.object({
  email: emailRule,
  password: Joi.string().max(72).required().messages({
    'string.empty': 'Password wajib diisi.',
    'any.required': 'Password wajib diisi.',
  }),
  rememberMe: Joi.boolean().default(false),
});

export const sessionUserSchema = Joi.object({
  id: Joi.string().uuid().required(),
  email: emailRule,
  fullName: Joi.string().trim().max(100).truncate().allow(null, '').optional(),
});

export const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true, 
    });

    if (error) {
      if (source === 'user') {
        console.warn('AUTH USER INVALID:', error.details.map((d) => d.path.join('.')));
        return res.status(400).json({ message: 'Identitas pengguna tidak valid.' });
      }

      const errors = {};
      for (const d of error.details) {
        const key = d.path.join('.');
        if (!errors[key]) errors[key] = d.message; // satu pesan per field
      }

      return res.status(400).json({ message: 'Data tidak valid.', errors });
    }

    req[source] = value;
    return next();
  };