import multer from 'multer';
import env from '../config/env.js';

export function notFoundHandler(req, res) {
  return res.status(404).json({
    ok: false,
    error: `Không tìm thấy đường dẫn: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    let message = 'Lỗi tải tệp lên máy chủ.';
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Kích thước ảnh vượt quá giới hạn cho phép (tối đa 5MB).';
    } else if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Chỉ được phép tải lên 1 tệp hình ảnh mỗi lần.';
    }
    return res.status(400).json({
      ok: false,
      error: message,
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      ok: false,
      error: 'Dữ liệu JSON gửi lên không hợp lệ.',
    });
  }

  const rawStatus = Number.isInteger(err?.statusCode)
    ? err.statusCode
    : Number.isInteger(err?.status)
      ? err.status
      : 500;
  const statusCode = rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;

  if (statusCode >= 500 && !env.isProd) {
    console.error('[Server Error]', err);
  }

  const response = {
    ok: false,
    error:
      statusCode >= 500 && env.isProd
        ? 'Đã xảy ra lỗi nội bộ máy chủ.'
        : err?.message || 'Đã xảy ra lỗi nội bộ máy chủ.',
  };

  if (!env.isProd && statusCode >= 500 && err?.stack) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
}
