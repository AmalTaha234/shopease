import { useContext } from 'react';
import { AuthContext } from '../context/authContext.js';

/** Gives any component { status, account, signIn, signOut }. */
export default function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>');
  return auth;
}
