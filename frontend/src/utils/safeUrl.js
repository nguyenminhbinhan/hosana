/**
 * Sanitizes external and relative URLs before rendering in href/src/audio attributes.
 * Permits only http://, https://, or safe single-slash relative paths (/...).
 */
export function getSafeUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  // Block ASCII control characters and whitespace inside URLs
  if (/[\u0000-\u0020\u007F]/.test(trimmed)) {
    return '';
  }

  // Allow safe relative paths (block protocol-relative // and /\)
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
      return '';
    }
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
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
