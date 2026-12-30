import { createContext } from 'react';

// The "channel" pages use to reach the signed-in account. Filled in by <AuthProvider>.
export const AuthContext = createContext(null);
