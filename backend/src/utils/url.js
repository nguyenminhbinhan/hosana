function validateUrlWithProtocols(val, allowedProtocols) {
  if (val === undefined || val === null || val === '') return true;
  if (typeof val !== 'string') return false;

  const trimmed = val.trim();
  if (trimmed === '') return true;

  // Block embedded ASCII whitespace/control characters that browsers normalize in schemes.
  if (/[\u0000-\u0020\u007F]/.test(trimmed)) {
    return false;
  }

  // Allow relative paths starting with a single '/' (block protocol-relative '//' and backslashes).
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && !trimmed.includes('\\');
  }

  try {
    const parsed = new URL(trimmed);
    return allowedProtocols.has(parsed.protocol) && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

/**
 * Validates that a URL is empty, a safe single-slash relative path,
 * or an absolute HTTP/HTTPS URL without embedded control characters.
 */
export function isValidUrlOrEmpty(val) {
  return validateUrlWithProtocols(val, new Set(['http:', 'https:']));
}

/**
 * Validates that an audio/media URL is empty, a safe single-slash relative path,
 * or an absolute HTTPS URL (blocks http://, javascript:, vbscript:, data:, //evil).
 */
export function isValidHttpsOrRelativeUrlOrEmpty(val) {
  return validateUrlWithProtocols(val, new Set(['https:']));
}

export const isValidAudioUrlOrEmpty = isValidHttpsOrRelativeUrlOrEmpty;
