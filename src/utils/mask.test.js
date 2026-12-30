import { describe, expect, it } from 'vitest';
import { maskEmail } from './mask.js';

describe('maskEmail', () => {
  it('keeps the first letter and the domain', () => {
    expect(maskEmail('alex@example.com')).toBe('a***@example.com');
    expect(maskEmail('a@x.com')).toBe('a***@x.com');
  });

  it('never crashes or reveals more on odd values', () => {
    expect(maskEmail('')).toBe('');
    expect(maskEmail('no-at-sign')).toBe('***');
    expect(maskEmail(undefined)).toBe('');
  });
});
