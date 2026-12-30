import { beforeEach, describe, expect, it, vi } from 'vitest';
import { canOpen, getCurrentAccount, signIn } from './auth.js';
import { callFunction, fetchSessionUser, signInWithPassword } from './db.js';

vi.mock('./db.js', () => ({
  callFunction: vi.fn(),
  fetchSessionUser: vi.fn(),
  onAuthChange: vi.fn(),
  signInWithPassword: vi.fn(),
  signOutUser: vi.fn(),
}));

const dbError = (code) => Object.assign(new Error(code), { code });

beforeEach(() => {
  vi.resetAllMocks();
  signInWithPassword.mockResolvedValue({ id: 'u1', email: 'tarek@shopease.test' });
  callFunction.mockResolvedValue('staff');
});

describe('signIn', () => {
  it('returns the account with its role from the database', async () => {
    expect(await signIn(' Tarek@ShopEase.test ', 'secret-pass')).toEqual({ id: 'u1', email: 'tarek@shopease.test', role: 'staff' });
    expect(signInWithPassword).toHaveBeenCalledWith('tarek@shopease.test', 'secret-pass');
    expect(callFunction).toHaveBeenCalledWith('current_role_name', {});
  });

  it('gives a friendly message for a wrong password', async () => {
    signInWithPassword.mockRejectedValue(dbError('SIGN_IN_FAILED'));
    await expect(signIn('tarek@shopease.test', 'wrong')).rejects.toThrow('don’t match an account');
  });

  it('never calls the database without an email and password', async () => {
    await expect(signIn('not-an-email', 'x')).rejects.toThrow('Enter your email and password.');
    await expect(signIn('tarek@shopease.test', '')).rejects.toThrow('Enter your email and password.');
    expect(signInWithPassword).not.toHaveBeenCalled();
  });
});

describe('getCurrentAccount', () => {
  it('is null when nobody is signed in', async () => {
    fetchSessionUser.mockResolvedValue(null);
    expect(await getCurrentAccount()).toBeNull();
    expect(callFunction).not.toHaveBeenCalled();
  });
});

describe('canOpen', () => {
  it('lets admins open staff pages, and keeps customers out of both', () => {
    expect(canOpen('admin', 'staff')).toBe(true);
    expect(canOpen('staff', 'staff')).toBe(true);
    expect(canOpen('staff', 'admin')).toBe(false);
    expect(canOpen('customer', 'staff')).toBe(false);
    expect(canOpen(undefined, 'admin')).toBe(false);
  });
});
