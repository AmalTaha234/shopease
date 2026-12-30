# ShopEase — Educational Demo Store

> ⚠️ **This is an educational demo, not a real shop.** All products are fictional, payments are **simulated**, and **no real charges or deliveries** ever take place. Please use made-up details only.

ShopEase is a responsive online store for fashion and lifestyle accessories, built with React,
Vite and Supabase.

**Version 2.0.0** (see [CHANGELOG.md](CHANGELOG.md)).

---

## Features

| Area | What it does |
|---|---|
| **Shop** | Home, catalog with search, filters, sorting and pages, product details with live stock, cart (saved in the browser) |
| **Checkout** | A guest checks out with fictional details. The database works out the prices, shipping ($4.99, **free from $75**) and total, and lowers the stock in the same step |
| **Confirmation** | The order reference, items and total. The order opens only with its secret token |
| **Staff** (`/staff/stock`) | Staff sign in and set each product's stock, from a phone or a computer |
| **Admin** (`/admin`) | Dashboard (orders today, to pack, to ship, revenue, low stock), every order with the next allowed step, and `/admin/products` to change prices and hide or show products |
| **Quality** | Responsive, keyboard-friendly, labelled forms, colour contrast checked, friendly loading, empty and error states |

### Business rules (kept by the database)
- Prices and totals come from the database; the browser never sends a price.
- Stock never goes below zero, and two orders can never take the same last item.
- Guests see only products on sale. Customers see only their own orders.
- Staff change stock only. Only admins change products, prices and order status.
- An order moves one step at a time: placed → packed → shipped → delivered, or cancelled before shipping (its stock goes back).

---

## Getting started

### Requirements
- [Node.js](https://nodejs.org/) **20.19 or newer** (this includes `npm`)
- A free [Supabase](https://supabase.com) project for ShopEase V2

### Run it on your computer
```bash
npm install          # download the project's packages (first time only)
cp .env.example .env.local    # then fill in your Supabase URL, anon key and DATABASE_URL
npm run db:migrate   # create or update the database from supabase/migrations
npm run dev          # start the development preview
```
Open **http://localhost:5173** in your browser.

If you created the tables by hand in the Supabase SQL Editor, record that first file without running it:
`npm run db:migrate -- --already-applied 0001_tables.sql`.

### Staff and admin accounts
There is no sign-up page for the team. For each person:
1. In Supabase, open **Authentication → Users → Add user**, and create the user with an email and password.
2. In the **SQL Editor**, give the role (a person reads this before running it):
   `update public.profiles set role = 'staff' where id = (select id from auth.users where email = 'tarek@example.com');`
   Use `'admin'` for the shop admin.
3. They sign in at `/staff/sign-in` (also linked in the footer).

### All commands
| Command | What it does |
|---|---|
| `npm run dev` | Start the development preview (includes a "simulate failed checkout" testing tool) |
| `npm run build` | Build the production website into the `dist/` folder |
| `npm run preview` | Serve the production build at http://localhost:4173 (run `npm run build` first) |
| `npm run lint` | Check the code for common mistakes (ESLint) |
| `npm test` | Run the automated tests (Vitest) |
| `npm run images` | Re-create the placeholder product images |
| `npm run db:migrate` | Apply new database migrations (needs `DATABASE_URL` in `.env.local`) |
| `npm run db:check` | Check the database rules as a guest, customers, staff and an admin (saves nothing) |
| `npm run db:seed-sql` | Print the catalog seed SQL from `src/data/mockData.js` |

Environment variables are listed in `.env.example`. Only `VITE_` values reach the browser.

---

## Deploying to Cloudflare Pages
The project is ready for **Cloudflare Pages**:
- **SPA routing works automatically.** The build has **no top-level `404.html`**, so Cloudflare Pages answers every address (e.g. `/products/4`, `/cart`) with `index.html`, and React Router shows the right page. Refreshing any page works, and unknown addresses show the site's own "Page not found" screen.
  - Don't add a `_redirects` file with `/* /index.html 200`. Cloudflare treats it as an infinite loop and ignores it.
  - Don't add a `404.html` to `public/`. That would switch off the automatic SPA routing.
- [`public/_headers`](public/_headers): **security headers** (Content-Security-Policy, no framing, no MIME sniffing) plus `noindex`, so search engines don't list the demo as a real shop. Also sets caching rules. Vite copies it into `dist/` during the build.

**Option A — Manual upload (Direct Upload)**
1. Run `npm run build` (with your `.env.local` in place: the Supabase address is built into the site).
2. In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages → Upload assets**.
3. Name the project, then drag the whole **`dist`** folder onto the upload area and select **Deploy**.

**Option B — From a Git repository**
Push the project to GitHub, then go to **Workers & Pages → Create → Pages → Connect to Git** and use:
- Framework preset: **React (Vite)**, or none
- Build command: **`npm run build`**
- Build output directory: **`dist`**
- Environment variables: **`NODE_VERSION` = `22`**, **`VITE_SUPABASE_URL`** and **`VITE_SUPABASE_ANON_KEY`** (the same values as `.env.local`). Never add `DATABASE_URL` here: it is a secret and the site does not need it.

**Note:** if you switch on Cloudflare Web Analytics later, its script comes from another website, so the security policy in `_headers` would block it until that site is added to `script-src` and `connect-src`.

---

## Project structure
| Folder / file | Purpose |
|---|---|
| `src/pages/` | One file per page; `staff/` and `admin/` hold the team's pages |
| `src/components/` | Reusable building blocks (Header, Footer, ProductCard, QuantityStepper, OrderTotals…) |
| `src/context/` | The shared cart (`CartContext.jsx`) and the signed-in account (`AuthContext.jsx`) |
| `src/hooks/` | Small reusable helpers (`useCart`, `useAddToCart`, `useServiceData`…) |
| `src/services/` | The **only** code that talks to data, through `db.js`: products, orders, auth, staff, admin |
| `src/utils/` | Plain rule functions: catalog filtering, stock limits, cart maths, form checks (each with a `.test.js` file) |
| `src/data/mockData.js` | The 24 fictional products and 6 categories: test data and the source of the seed |
| `supabase/migrations/`, `supabase/checks/` | The database, one numbered file per change, and its checks |
| `docs/` | PRD and technical plan summaries, one spec per feature, the technical debt log |
| `.github/workflows/ci.yml` | GitHub Actions: tests, lint and build on every pull request |
| `src/styles/` | Design tokens (`theme.css`: colours, spacing, fonts) and shared styles |
| `public/images/products/` | Placeholder product illustrations (SVG, about 4 KB each) |
| `scripts/` | Database migrate, check and seed helpers, and the placeholder images |
| `public/_headers` | Cloudflare Pages security and caching headers (copied into `dist/`) |

---

## Known limitations
- **No customer accounts yet:** sign-up, saved details and order history come in version 2.1.0.
- **Simulated payments:** no money is ever taken.
- **Team accounts are made by hand** in Supabase (see above).
- The dashboard's "orders today" uses the database's day (UTC).
- **Placeholder images:** products use simple generated illustrations.
- The catalog filters and pages products in the browser, which is fine for a small catalog.
- The Help / About footer topics are plain text.

---

## Tech stack
React 18 · React Router 7 · Vite 7 · plain CSS with design tokens · Supabase (Postgres, Auth, Row Level Security) · Vitest · ESLint · Cloudflare Pages
