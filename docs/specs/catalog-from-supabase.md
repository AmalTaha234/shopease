# Spec: catalog from Supabase

**Branch:** `feature/catalog-from-supabase` · **Requirements:** NFR-06 (every V1 feature still works), prepares FR-05 · **Debt:** #1, #4, #5

## Goal
The shop reads its categories and products from Supabase instead of `src/data/mockData.js`.
A customer sees exactly what they saw in V1.

## In scope
- Migration `0002_catalog.sql`: turn on Row Level Security for every table (deny by default),
  let anyone read categories, active products, stock and shop settings, and load V1's catalog
  with the same ids (so `/products/4` still works).
- `src/lib/supabase.js`: the one Supabase client, from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- `src/services/db.js`: the only file that calls Supabase.
- `src/services/products.js`: same function names and return shapes as V1; cents become dollars here.
- Allow the Supabase address in `connect-src` in `public/_headers` and `vite.config.js`.
- `npm run db:migrate`.

## Out of scope
Checkout and orders (next spec), accounts, admin, staff. Filtering in the database (debt #6).

## Acceptance
- Home shows the 6 featured products; Catalog shows 22 active products, 12 a page; search, filters and sorting work as in V1.
- `/products/16` (inactive) shows Not available.
- No page imports Supabase or `mockData.js`.
- `npm test`, `npm run lint` and `npm run build` pass; `npm run preview` loads the catalog (the security policy allows Supabase).
