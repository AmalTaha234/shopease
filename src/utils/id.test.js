import { afterEach, describe, expect, it, vi } from 'vitest';
import { createId } from './id.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('createId', () => {
  afterEach(() => vi.restoreAllMocks());

  it('creates unique UUIDs', () => {
    const a = createId();
    expect(a).toMatch(UUID);
    expect(createId()).not.toBe(a);
  });

  it('still works when crypto.randomUUID is not available (non-https pages)', () => {
    vi.spyOn(crypto, 'randomUUID', 'get').mockReturnValue(undefined);
    expect(createId()).toMatch(UUID);
  });
});
