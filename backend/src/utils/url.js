/**
 * Validates that a URL is empty, a safe single-slash relative path,
 * or an absolute HTTP/HTTPS URL without embedded control characters.
 */
export function isValidUrlOrEmpty(val) {
  if (val === undefined || val === null || val === '') return true;
  if (typeof val !== 'string') return false;

  const trimmed = val.trim();
  if (trimmed === '') return true;

  // Block embedded ASCII whitespace/control characters that browsers normalize in schemes.
  if (/[\u0000-\u0020\u007F]/.test(trimmed)) {
    return false;
  }

  // Allow relative paths starting with a single '/' (block protocol-relative '//' and '/\').
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && !trimmed.startsWith('/\\');
  }

  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
}
