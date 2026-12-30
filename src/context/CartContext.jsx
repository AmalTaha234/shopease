import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CartContext } from './cartContext.js';
import { addItem, countItems, removeItem, sanitizeCart, updateItemQuantity } from '../utils/cart.js';

const STORAGE_KEY = 'shopease:cart';

/** Read the saved cart from the browser. Broken or old data is cleaned up (or ignored). */
function loadCart() {
  try {
    return sanitizeCart(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return [];
  }
}

/**
 * Shares one cart with every page. The cart is saved in localStorage,
 * so it survives a page refresh. It stores only { productId, quantity } — never prices.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  // Always holds the latest items, so two very fast clicks both count correctly
  const itemsRef = useRef(items);

  const commit = useCallback((next) => {
    itemsRef.current = next;
    setItems(next);
  }, []);

  // Save after every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be full or blocked (e.g. private mode) — the cart still works until refresh.
    }
  }, [items]);

  // Keep several open tabs in sync
  useEffect(() => {
    const onStorage = (event) => event.key === STORAGE_KEY && commit(loadCart());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [commit]);

  /** Returns { status, quantityAdded, max } so the caller can show the right message. */
  const addToCart = useCallback(
    (product, quantity = 1) => {
      const result = addItem(itemsRef.current, product, quantity);
      if (result.items !== itemsRef.current) commit(result.items);
      return result;
    },
    [commit],
  );

  const updateQuantity = useCallback(
    (productId, quantity, stock) => commit(updateItemQuantity(itemsRef.current, productId, quantity, stock)),
    [commit],
  );

  const removeFromCart = useCallback((productId) => commit(removeItem(itemsRef.current, productId)), [commit]);

  const clearCart = useCallback(() => commit([]), [commit]);

  const value = useMemo(
    () => ({ items, itemCount: countItems(items), addToCart, updateQuantity, removeFromCart, clearCart }),
    [items, addToCart, updateQuantity, removeFromCart, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
