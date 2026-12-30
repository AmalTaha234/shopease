// Sign-in for staff and admins. Accounts are made in the Supabase dashboard, and a human gives
// the role (see README). The role always comes from the database, never from the browser.
import { callFunction, fetchSessionUser, onAuthChange, signInWithPassword, signOutUser } from './db.js';

export class AuthError extends Error {}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NETWORK = 'We couldn’t reach the store. Please try again.';

async function accountFor(user) {
  if (!user) return null;
  const role = await callFunction('current_role_name', {});
  return { id: user.id, email: user.email, role: role ?? 'customer' };
}

/** Signs in and returns { id, email, role }. */
export async function signIn(email, password) {
  const cleanEmail = String(email ?? '').trim().toLowerCase();
  if (!EMAIL.test(cleanEmail) || !password) throw new AuthError('Enter your email and password.');
  try {
    return await accountFor(await signInWithPassword(cleanEmail, password));
  } catch (error) {
    if (error.code === 'SIGN_IN_FAILED') throw new AuthError('That email and password don’t match an account.');
    throw new AuthError(NETWORK);
  }
}

export async function signOut() {
  await signOutUser();
}

/** The account that is signed in now, or null. */
export async function getCurrentAccount() {
  return accountFor(await fetchSessionUser());
}

/** Calls `callback(account)` after every sign-in or sign-out. Returns a function to stop. */
export function watchAccount(callback) {
  return onAuthChange((user) => {
    accountFor(user)
      .then(callback)
      .catch(() => callback(null));
  });
}

/** Admins may open staff pages too. Customers open neither. */
export function canOpen(role, needed) {
  if (needed === 'admin') return role === 'admin';
  if (needed === 'staff') return role === 'staff' || role === 'admin';
  return false;
}
