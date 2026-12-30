# Spec: checkout with place_order

**Branch:** `feature/checkout-place-order` · **Requirements:** FR-04, FR-08, NFR-01, NFR-02, NFR-03, NFR-06 · **Debt:** #2, #3, #9

## Goal
A guest's order is saved in Supabase by the `place_order` function, in one transaction:
prices from the database, stock checked and lowered, the same checkout never saved twice.
The confirmation page opens it with `get_order` and its access token, as in V1.

## In scope
- Migration `0003_checkout.sql`: roles (a profile for every new account; customer, staff, admin),
  the rest of Row Level Security from the permission matrix, and the four functions from the
  API contracts: `place_order`, `get_order`, `set_stock`, `update_order_status`.
- `supabase/checks/check-db.sql` and `npm run db:check`: proves the rules as a guest, two customers,
  staff and an admin, and saves nothing.
- `src/services/orders.js`: same function names and return shapes as V1. It sends product ids and
  quantities only, never a price; it turns each error name into a friendly message.

## Out of scope
Sign-in, saved details and order history, admin and staff pages.

## Error messages
| Error | Message to the customer |
|---|---|
| EMPTY_CART | Your cart is empty. |
| OUT_OF_STOCK | One of the products in your cart is out of stock or has too few left. Please check your cart. |
| PRODUCT_NOT_AVAILABLE | One of the products in your cart is no longer available. |
| INVALID_QUANTITY | One of the quantities is not valid. |
| INVALID_DETAILS | Please check your details and try again. |
| anything else | We couldn't reach the store. Your cart is safe, please try again. |

## Acceptance
- `npm run db:check` prints ALL CHECKS PASSED.
- A guest buys 2 Classic Handbags: the confirmation shows the database's total, and the stock in Supabase goes down by 2.
- A second browser cannot open the confirmation without the token.
- `npm test`, `npm run lint` and `npm run build` pass.
