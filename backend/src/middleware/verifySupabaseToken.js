
import { jwtVerify, createRemoteJWKSet } from 'jose';

const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, '');

if (!SUPABASE_URL) {
  throw new Error('SUPABASE_URL belum diatur di backend .env');
}

const JWKS = createRemoteJWKSet(
  new URL(`${SUPABASE_URL}/auth/v1/.well-known/jwks.json`)
);

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const verifySupabaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Token autentikasi tidak ditemukan.',
      });
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        message: 'Token autentikasi kosong.',
      });
    }

    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `${SUPABASE_URL}/auth/v1`,
      algorithms: ['ES256', 'RS256'],
    });

    if (
      typeof payload.sub !== 'string' ||
      !UUID_REGEX.test(payload.sub)
    ) {
      return res.status(401).json({
        message: 'UUID pengguna tidak valid.',
      });
    }

    if (
      typeof payload.email !== 'string' ||
      !payload.email.trim()
    ) {
      return res.status(401).json({
        message: 'Email pengguna tidak valid.',
      });
    }

    const metadata = payload.user_metadata || {};

    const fullName =
      typeof metadata.full_name === 'string'
        ? metadata.full_name.trim()
        : typeof metadata.name === 'string'
          ? metadata.name.trim()
          : null;

    req.user = {
      id: payload.sub,
      email: payload.email.trim().toLowerCase(),
      fullName: fullName || null,
    };

    return next();

  } catch (error) {
    console.error('VERIFIKASI TOKEN ERROR:', {
      message: error.message,
      code: error.code,
    });

    return res.status(401).json({
      message: 'Token tidak valid atau sudah kedaluwarsa.',
    });
  }
};
