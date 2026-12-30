# ShopEase V2: technical plan summary

This is the part the code depends on.

## Architecture
- **React app (V1, kept):** pages, the cart in the browser, forms. `src/services` is the only code that talks to data.
- **Supabase:** Postgres, sign-in (email and Google), Row Level Security, database functions.
- **Cloudflare Pages (V1, kept):** hosts the built app.

Every rule that protects money or data lives in the database: prices and totals, stock, roles.

## Modules
| Folder | Job |
|---|---|
| `src/pages`, `src/components` | V1's pages and shared parts |
| `src/services` | The only code that talks to Supabase |
| `src/lib/supabase.js` | The one Supabase client |
| `supabase/migrations` | The database, one numbered file per change |

## Tables
profiles, categories, products, product_stock, shop_settings, orders, order_items.
Money in whole cents. Stock in its own table. Order items keep the name and price at the time of the order.

## Permission matrix
| Table | Guest | Customer | Staff | Admin |
|---|---|---|---|---|
| profiles | none | own: read, change details (never role) | own | read all |
| categories, products | read active | read active | read active | read all, write |
| product_stock | read | read | read; change through set_stock | read; change through set_stock |
| shop_settings | read | read | read | read, change |
| orders, order_items | own order through get_order and its token | own: read; create through place_order | none | read all; status through update_order_status |

## API contracts
| Contract | Who | Input | Output | Errors |
|---|---|---|---|---|
| place_order | anyone | items, customer details, request id | reference, access token, total | EMPTY_CART, TOO_MANY_LINES, DUPLICATE_PRODUCT, INVALID_QUANTITY, PRODUCT_NOT_AVAILABLE, OUT_OF_STOCK, INVALID_DETAILS |
| get_order | anyone with the reference and token | reference, access token | the order; nothing if the token is wrong | none |
| set_stock | staff, admins | product id, quantity | product id, new quantity | NOT_ALLOWED, INVALID_QUANTITY, PRODUCT_NOT_FOUND |
| update_order_status | admins | order id, new status | order id, status | NOT_ALLOWED, ORDER_NOT_FOUND, INVALID_STATUS_CHANGE |
| admin_dashboard | admins | low-stock limit (default 3) | orders by status, orders today, revenue (not cancelled), low-stock products | NOT_ALLOWED, INVALID_QUANTITY |
