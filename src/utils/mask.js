/** Hide most of an email for display, e.g. "alex@example.com" → "a***@example.com". Display only: the stored value is unchanged. */
export function maskEmail(email) {
  if (typeof email !== 'string') return '';
  const at = email.indexOf('@');
  if (at < 1) return email ? '***' : '';
  return `${email[0]}***${email.slice(at)}`;
}
