import { createContext } from 'react';

// The "channel" pages use to reach the shared cart. Filled in by <CartProvider> (CartContext.jsx).
export const CartContext = createContext(null);
