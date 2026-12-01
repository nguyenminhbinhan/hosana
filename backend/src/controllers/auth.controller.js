import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { AUTH_COOKIE_NAME } from '../middleware/auth.js';
import { readDatabase, updateDatabase } from '../services/storage.service.js';

function safeStringEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a), 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(String(b), 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function hashScryptPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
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

function normalizeRole(role) {
  return role === 'super_admin' ? 'super_admin' : 'editor';
}

function sanitizeAdmin(admin) {
  return {
    id: admin.id,
    username: admin.username,
    displayName: admin.displayName || admin.username,
    role: normalizeRole(admin.role),
    createdAt: admin.createdAt || null,
    updatedAt: admin.updatedAt || null,
  };
}

function signAdminToken(admin) {
  const payload = {
    id: admin.id,
    username: admin.username,
    displayName: admin.displayName || admin.username,
    role: normalizeRole(admin.role),
  };
  return jwt.sign(payload, env.jwt.secret, {
    algorithm: 'HS256',
    expiresIn: env.jwt.expiresIn,
  });
}

function findCallerAdmin(admins, reqAdmin) {
  return (
    admins.find(
      (a) =>
        (reqAdmin.id && a.id === reqAdmin.id) ||
        safeStringEqual(a.username, reqAdmin.username)
    ) || null
  );
}

export async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    const db = await readDatabase();
    const admins = Array.isArray(db.admins) ? db.admins : [];

    const matchedAdmin = admins.find((a) => safeStringEqual(username, a.username));
    const isPasswordValid = matchedAdmin
      ? verifyScryptPassword(password, matchedAdmin.passwordHash)
      : false;

    if (!matchedAdmin || !isPasswordValid) {
      return res.status(401).json({
        ok: false,
        error: 'Tên đăng nhập hoặc mật khẩu không chính xác.',
      });
    }

    const user = sanitizeAdmin(matchedAdmin);
    const token = signAdminToken(matchedAdmin);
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

export async function getMe(req, res, next) {
  try {
    const db = await readDatabase();
    const admins = Array.isArray(db.admins) ? db.admins : [];
    const matched = findCallerAdmin(admins, req.admin);
    return res.json({
      ok: true,
      user: matched ? sanitizeAdmin(matched) : req.admin,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAdmins(_req, res, next) {
  try {
    const db = await readDatabase();
    const admins = Array.isArray(db.admins) ? db.admins : [];
    return res.json({
      ok: true,
      data: admins.map(sanitizeAdmin),
    });
  } catch (err) {
    return next(err);
  }
}

export async function createAdmin(req, res, next) {
  try {
    const { username, password, displayName, role } = req.validatedBody;
    let createdAdmin;

    await updateDatabase((db) => {
      const admins = Array.isArray(db.admins) ? db.admins : [];
      const duplicate = admins.some(
        (a) => a.username.toLowerCase() === username.toLowerCase()
      );
      if (duplicate) {
        const err = new Error(`Tên đăng nhập "${username}" đã tồn tại.`);
        err.statusCode = 409;
        throw err;
      }

      const now = new Date().toISOString();
      createdAdmin = {
        id: `adm-${crypto.randomUUID().slice(0, 8)}`,
        username,
        displayName,
        role: normalizeRole(role),
        passwordHash: hashScryptPassword(password),
        createdAt: now,
        updatedAt: now,
      };
      db.admins = [...admins, createdAdmin];
      return db;
    });

    return res.status(201).json({
      ok: true,
      data: sanitizeAdmin(createdAdmin),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateAdmin(req, res, next) {
  try {
    const { id } = req.params;
    const { username, displayName, newPassword, currentPassword, role } = req.validatedBody;
    let updatedAdmin;
    let updatedSelf = false;

    await updateDatabase((db) => {
      const admins = Array.isArray(db.admins) ? db.admins : [];
      const caller = findCallerAdmin(admins, req.admin);
      if (!caller || !verifyScryptPassword(currentPassword, caller.passwordHash)) {
        const err = new Error('Mật khẩu quản trị hiện tại không chính xác.');
        err.statusCode = 401;
        throw err;
      }

      const targetIdx = admins.findIndex((a) => a.id === id);
      if (targetIdx === -1) {
        const err = new Error(`Không tìm thấy tài khoản admin với ID "${id}".`);
        err.statusCode = 404;
        throw err;
      }

      const duplicate = admins.some(
        (a) => a.id !== id && a.username.toLowerCase() === username.toLowerCase()
      );
      if (duplicate) {
        const err = new Error(`Tên đăng nhập "${username}" đã được sử dụng.`);
        err.statusCode = 409;
        throw err;
      }

      const target = admins[targetIdx];
      const nextRole = role ? normalizeRole(role) : normalizeRole(target.role);

      if (normalizeRole(target.role) === 'super_admin' && nextRole !== 'super_admin') {
        const superAdminCount = admins.filter(
          (a) => normalizeRole(a.role) === 'super_admin'
        ).length;
        if (superAdminCount <= 1) {
          const err = new Error('Không thể hạ quyền tài khoản super_admin cuối cùng.');
          err.statusCode = 400;
          throw err;
        }
      }

      updatedSelf = caller.id === target.id;

      updatedAdmin = {
        ...target,
        username,
        displayName,
        role: nextRole,
        passwordHash: newPassword
          ? hashScryptPassword(newPassword)
          : target.passwordHash,
        updatedAt: new Date().toISOString(),
      };
      admins[targetIdx] = updatedAdmin;
      db.admins = admins;
      return db;
    });

    const sanitized = sanitizeAdmin(updatedAdmin);
    let freshToken;
    if (updatedSelf) {
      freshToken = signAdminToken(updatedAdmin);
      res.cookie(AUTH_COOKIE_NAME, freshToken, buildCookieOptions());
    }

    return res.json({
      ok: true,
      data: sanitized,
      ...(freshToken ? { token: freshToken, user: sanitized } : {}),
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteAdmin(req, res, next) {
  try {
    const { id } = req.params;
    let removedAdmin;

    await updateDatabase((db) => {
      const admins = Array.isArray(db.admins) ? db.admins : [];
      if (admins.length <= 1) {
        const err = new Error('Không thể xóa tài khoản quản trị cuối cùng.');
        err.statusCode = 400;
        throw err;
      }

      const caller = findCallerAdmin(admins, req.admin);
      const target = admins.find((a) => a.id === id);
      if (!target) {
        const err = new Error(`Không tìm thấy tài khoản admin với ID "${id}".`);
        err.statusCode = 404;
        throw err;
      }
      if (caller && caller.id === target.id) {
        const err = new Error('Không thể tự xóa tài khoản đang đăng nhập.');
        err.statusCode = 400;
        throw err;
      }
      if (normalizeRole(target.role) === 'super_admin') {
        const superAdminCount = admins.filter(
          (a) => normalizeRole(a.role) === 'super_admin'
        ).length;
        if (superAdminCount <= 1) {
          const err = new Error('Không thể xóa tài khoản super_admin cuối cùng.');
          err.statusCode = 400;
          throw err;
        }
      }

      removedAdmin = target;
      db.admins = admins.filter((a) => a.id !== id);
      return db;
    });

    return res.json({
      ok: true,
      data: sanitizeAdmin(removedAdmin),
    });
  } catch (err) {
    return next(err);
  }
}
