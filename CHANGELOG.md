# Changelog

All notable changes to ShopEase. Versions follow semantic versioning (MAJOR.MINOR.PATCH).

## 2.0.0 (2026-12-24)

ShopEase V2: the shop runs on a real database, and the team runs it without a developer.

### Added
- Products, prices and stock come from the database (Supabase), not a file.
- Checkout saves real orders: the database works out every price and total and lowers the
  stock in one step, so the last item can never be sold twice. (FR-04, FR-08)
- Staff sign in and set stock from a phone. (FR-07)
- Admin dashboard: orders today, orders to pack and ship, revenue and low stock.
- The admin sees every order and moves it on: packed, shipped, delivered, or cancelled with
  the stock put back. (FR-06, FR-10)
- The admin changes prices and hides or shows products. (FR-05)
- Database checks (`npm run db:check`): 21 checks of the rules for guests, customers, staff and
  admins.
- GitHub Actions runs the tests, lint and build on every pull request.

### Changed
- Only staff and admins can reach the staff and admin pages, and the database refuses their
  data to anyone else. (NFR-01, NFR-03)
- The security policy allows the Supabase address, so the live site can reach the database.

### Fixed
- Stock now goes down with every order. (Debt items 2 and 3)
- Prices are stored in whole cents. (Debt item 4)

### Not in this version
- Customer accounts, saved details and order history (FR-01 to FR-03) come in 2.1.0.
- Payments stay simulated.

## 1.0.0
ShopEase V1: the demo store (catalog, cart and a simulated checkout, no database).
