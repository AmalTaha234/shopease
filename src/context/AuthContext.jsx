import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './authContext.js';
import { getCurrentAccount, signIn as serviceSignIn, signOut as serviceSignOut, watchAccount } from '../services/auth.js';

/**
 * Shares the signed-in account ({ id, email, role } or null) with every page.
 * status is 'loading' until the saved session has been read.
 */
export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', account: null });

  useEffect(() => {
    let active = true;
    getCurrentAccount()
      .then((account) => active && setState({ status: 'ready', account }))
      .catch(() => active && setState({ status: 'ready', account: null }));
    const stop = watchAccount((account) => active && setState({ status: 'ready', account }));
    return () => {
      active = false;
      stop();
    };
  }, []);

  const signIn = useCallback(async (email, password) => {
    const account = await serviceSignIn(email, password);
    setState({ status: 'ready', account });
    return account;
  }, []);

  const signOut = useCallback(async () => {
    await serviceSignOut();
    setState({ status: 'ready', account: null });
  }, []);

  const value = useMemo(() => ({ ...state, signIn, signOut }), [state, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
