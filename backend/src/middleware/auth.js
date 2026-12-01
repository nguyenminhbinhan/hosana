import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const AUTH_COOKIE_NAME = 'hosana_token';

function extractToken(req) {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.trim().length > 0) {
    return cookieToken.trim();
  }

  const authHeader = req.headers?.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer.length > 0) {
      return bearer;
    }
  }

  return null;
}

export function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({
      ok: false,
      error: 'Phiên đăng nhập không hợp lệ hoặc chưa xác thực.',
    });
  }

  try {
    const decoded = jwt.verify(token, env.jwt.secret, {
      algorithms: ['HS256'],
    });
    if (!decoded || typeof decoded !== 'object' || typeof decoded.username !== 'string' || !decoded.username.trim()) {
      return res.status(401).json({
        ok: false,
        error: 'Token xác thực không hợp lệ.',
      });
    }
    req.admin = {
      id: typeof decoded.id === 'string' ? decoded.id : '',
      username: decoded.username,
      displayName: typeof decoded.displayName === 'string' ? decoded.displayName : decoded.username,
      role: decoded.role === 'super_admin' || decoded.role === 'editor' ? decoded.role : 'editor',
    };
    return next();
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
        : 'Token xác thực không hợp lệ.';
    return res.status(401).json({
      ok: false,
      error: message,
    });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({
        ok: false,
        error: 'Phiên đăng nhập không hợp lệ hoặc chưa xác thực.',
      });
    }
    if (!allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({
        ok: false,
        error: 'Bạn không có quyền thực hiện thao tác này.',
      });
    }
    return next();
  };
}

export default requireAuth;
