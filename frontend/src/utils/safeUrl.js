function sanitizeUrlWithProtocols(value, allowedProtocols) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  // Block ASCII control characters and whitespace inside URLs
  if (/[\u0000-\u0020\u007F]/.test(trimmed)) {
    return '';
  }

  // Allow safe single-slash relative paths (block protocol-relative // and backslashes)
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.includes('\\')) {
      return '';
    }
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (allowedProtocols.has(parsed.protocol) && parsed.hostname) {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Sanitizes external and relative URLs before rendering in href/src attributes.
 * Permits only http://, https://, or safe single-slash relative paths (/...).
 */
export function getSafeUrl(value) {
  return sanitizeUrlWithProtocols(value, new Set(['http:', 'https:']));
}

/**
 * Sanitizes audio URLs before playback.
 * Permits only https:// or safe single-slash relative paths (/...).
 */
export function getSafeAudioUrl(value) {
  return sanitizeUrlWithProtocols(value, new Set(['https:']));
}

export function getSafeEmail(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(trimmed)) {
    return '';
  }
  return trimmed;
}

export function getSafeTel(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[^0-9+\-().\s]/g, '').trim();
}
