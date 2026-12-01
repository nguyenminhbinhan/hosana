import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import env from '../config/env.js';

export const securityHelmet = helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
});

export const securityCors = cors({
  origin: env.clientOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

function createLimiter({ windowMs, limit, message }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        ok: false,
        error: message,
      });
    },
  });
}

export const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: 'Quá nhiều lần đăng nhập thất bại. Vui lòng thử lại sau 15 phút.',
});

export const bookingLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: 'Bạn đã gửi quá nhiều yêu cầu đặt lịch. Vui lòng thử lại sau 15 phút.',
});

export const apiLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  message: 'Quá nhiều yêu cầu tới máy chủ. Vui lòng thử lại sau.',
});
