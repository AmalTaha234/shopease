import { useCallback } from 'react';
import useCart from './useCart.js';
import useToast from './useToast.js';

/** Builds the pop-up message for each possible result of adding to the cart. */
function messageFor(result, product) {
  switch (result.status) {
    case 'added':
      return `Added ${result.quantityAdded} × ${product.name} to your cart.`;
    case 'limited':
      return `Added ${result.quantityAdded} × ${product.name}. You’ve reached the limit of ${result.max} for this product.`;
    case 'max-reached':
      return `You already have the maximum (${result.max}) of ${product.name} in your cart.`;
    case 'cart-full':
      return 'Your cart is full. Please check out or remove an item first.';
    default:
      return `Sorry, ${product.name} is not available right now.`;
  }
}

/** Used by every "Add to Cart" button: adds the product and shows a message. */
export default function useAddToCart() {
  const { addToCart } = useCart();
  const { showToast } = useToast();

  return useCallback(
    (product, quantity = 1) => {
      const result = addToCart(product, quantity);
      showToast(messageFor(result, product));
      return result;
    },
    [addToCart, showToast],
  );
}
