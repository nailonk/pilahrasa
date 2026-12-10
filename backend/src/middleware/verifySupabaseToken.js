
import { jwtVerify, createRemoteJWKSet } from 'jose';

const SUPABASE_URL = process.env.SUPABASE_URL;

if (!SUPABASE_URL) {
  throw new Error('SUPABASE_URL belum diatur di backend .env');
}

const JWKS = createRemoteJWKSet(
  new URL(`${SUPABASE_URL}/auth/v1/.well-known/jwks.json`)
);

export const verifySupabaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Token autentikasi tidak ditemukan',
      });
    }

    const token = authHeader.split(' ')[1];

    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `${SUPABASE_URL}/auth/v1`,
    });

    if (!payload.sub || !payload.email) {
      return res.status(401).json({
        message: 'Identitas pengguna tidak lengkap',
      });
    }

    req.user = {
      id: payload.sub,
      email: payload.email,
      fullName:
        payload.user_metadata?.full_name ||
        payload.user_metadata?.name ||
        null,
      googleId: payload.user_metadata?.provider_id || null,
    };

    next();
  } catch (error) {
    console.error('Verifikasi token gagal:', error.message);

    return res.status(401).json({
      message: 'Token tidak valid atau sudah kedaluwarsa',
    });
  }
};
