import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { AUTH_COOKIE_NAME } from '../middleware/auth.js';

function safeStringEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a), 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(String(b), 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyScryptPassword(password, storedHash) {
  const parts = String(storedHash).split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }

  const [, salt, hashHex] = parts;
  if (!salt || !hashHex || hashHex.length % 2 !== 0) {
    return false;
  }

  let expectedBuf;
  try {
    expectedBuf = Buffer.from(hashHex, 'hex');
  } catch {
    return false;
  }

  if (expectedBuf.length === 0) {
    return false;
  }

  const derivedBuf = crypto.scryptSync(String(password), salt, expectedBuf.length);
  if (derivedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

function parseExpiresInMs(expiresIn) {
  if (typeof expiresIn === 'number' && Number.isFinite(expiresIn)) {
    return expiresIn * 1000;
  }
  const match = String(expiresIn).trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    return 8 * 60 * 60 * 1000;
  }
  const value = Number.parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
}

function buildCookieOptions() {
  return {
    httpOnly: true,
    sameSite: env.isProd ? 'none' : 'lax',
    secure: env.isProd,
    path: '/',
    maxAge: parseExpiresInMs(env.jwt.expiresIn),
  };
}

export async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    const isUsernameValid = safeStringEqual(username, env.admin.username);
    const isPasswordValid = verifyScryptPassword(password, env.admin.passwordHash);

    if (!isUsernameValid || !isPasswordValid) {
      return res.status(401).json({
        ok: false,
        error: 'Tên đăng nhập hoặc mật khẩu không chính xác.',
      });
    }

    const user = {
      username: env.admin.username,
      role: 'admin',
    };

    const token = jwt.sign(user, env.jwt.secret, {
      algorithm: 'HS256',
      expiresIn: env.jwt.expiresIn,
    });

    res.cookie(AUTH_COOKIE_NAME, token, buildCookieOptions());

    return res.json({
      ok: true,
      user,
      token,
    });
  } catch (err) {
    return next(err);
  }
}

export function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: env.isProd ? 'none' : 'lax',
    secure: env.isProd,
    path: '/',
  });

  return res.json({ ok: true });
}

export function getMe(req, res) {
  return res.json({
    ok: true,
    user: req.admin,
  });
}
