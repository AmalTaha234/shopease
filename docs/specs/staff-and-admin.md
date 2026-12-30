# Spec: staff and admin areas

Built with the `admin-screen` and `new-migration` skills. Branch: `feature/staff-and-admin`.

## Goal
Nadine (admin) runs the shop from the browser and Tarek (staff) keeps the stock true from his
phone, with no developer. Meets FR-05, FR-06, FR-07 and FR-10, and NFR-01.

## In scope
- Sign-in page for staff and admins (`/staff/sign-in`), email and password. Accounts are made in
  the Supabase dashboard; a human gives the role with SQL. No sign-up page.
- `RequireRole`: only the right role sees `/staff/...` and `/admin/...`; anyone else is sent to sign in.
- Staff stock page (`/staff/stock`): every active product with its stock, one number to change
  and save per row, through `set_stock`. Works on a phone.
- Admin dashboard (`/admin`): orders by status, orders today, revenue (not counting cancelled),
  low stock (3 or fewer), from a new admin-only database function `admin_dashboard`.
- Admin orders (on `/admin`): newest first, with date, customer, total, items and status, and a
  button for each next step allowed by `update_order_status`.
- Admin products (`/admin/products`): every product, hidden ones too; change the price, hide or show.
- Migration `0004_admin_dashboard.sql`.

## Out of scope
Customer accounts and order history (next: v2.1), adding new products with images, categories,
shop settings, emails, Google sign-in.

## Acceptance
1. A guest or customer who opens `/admin` or `/staff/stock` is sent to the sign-in page.
2. Tarek changes a stock number on a phone-size screen; the catalog shows the new stock.
3. Tarek cannot open `/admin`, and the database refuses `admin_dashboard` for staff (check 18).
4. The dashboard numbers match the orders and stock in Supabase (check 19).
5. Nadine changes a price and hides a product; the shop shows the price, and guests no longer
   see the hidden product; staff cannot do either (check 20).
6. Nadine packs a new order; a step that is not allowed is refused by name (check 21).
7. `npm test`, `npm run lint`, `npm run build` and `npm run db:check` all pass.
