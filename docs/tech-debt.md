# Technical debt log

Found by reviewing V1's code. Impact: High, Medium or Low.

| # | Debt | Where | Impact | Plan | Status |
|---|---|---|---|---|---|
| 1 | Products and categories live in a file | `src/data/mockData.js` | High | Read them from Supabase | Fixed |
| 2 | Orders are saved in the browser tab; the rules run in the browser | `src/services/orders.js` | High | Orders through `place_order` | Fixed |
| 3 | Stock never goes down after an order | `src/services/orders.js` | High | `place_order` lowers it in one transaction | Fixed |
| 4 | Prices are decimals (49.99) | `src/data/mockData.js` | Medium | Cents in the database, converted in services | Fixed |
| 5 | The security policy only allows `connect-src 'self'`: the live site would block Supabase | `public/_headers`, `vite.config.js` | High | Allow the Supabase address | Fixed |
| 6 | The catalog filters and pages all products in the browser | `src/services/products.js` | Medium | Fine for 24 products; filter and page in the database when the catalog grows | Open |
| 7 | The shipping fee and free-shipping amount are written in the code as well as the database | `src/utils/cart.js` | Medium | Read them from `shop_settings` | Open |
| 8 | The README describes V1 only | `README.md` | Medium | Update with V2 setup | Fixed in v2.0.0 |
| 9 | V1's order status is `received`; V2's is `placed` | `src/services/orders.js` | Low | Use the database's status names | Fixed |
| 10 | The rule "pages never reach the data" was only written down | `eslint.config.js` | Medium | An ESLint rule enforces it | Fixed |
| 11 | Staff and admin accounts get their role by hand, with SQL in Supabase | `README.md` | Low | A Team page for the admin, when the shop has more staff | Open |
| 12 | The dashboard's "orders today" uses the database's day (UTC), not Cairo's | `0004_admin_dashboard.sql` | Low | Pass the shop's time zone in a new migration | Open |
