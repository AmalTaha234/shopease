// V1's fictional store data. In V2 the shop reads from Supabase, so this file is only:
//   - the source of the catalog seed (scripts/generate-seed.mjs -> supabase/migrations/0002_catalog.sql)
//   - the test fixture (src/test/fakeDb.js)
// Pages and services must NOT import it.

export const categories = [
  { id: 1, name: 'Bags', slug: 'bags' },
  { id: 2, name: 'Watches', slug: 'watches' },
  { id: 3, name: 'Eyewear', slug: 'eyewear' },
  { id: 4, name: 'Audio', slug: 'audio' },
  { id: 5, name: 'Accessories', slug: 'accessories' },
  { id: 6, name: 'Lifestyle', slug: 'lifestyle' },
];

const img = (slug) => `/images/products/${slug}.svg`;

// Test cases built into the data:
//  - 6 featured products (shown on the Home page)
//  - 2 out-of-stock products (stock: 0)  → Blue-Light Glasses, Woven Belt
//  - 2 inactive products (active: false) → Kids Headphones, Desk Plant Pot (hidden from customers)
//  - 1 low-stock product (stock: 3)      → Mini Crossbody Bag (quantity limit test)
export const products = [
  // Bags
  {
    id: 1, category_id: 1, name: 'Classic Handbag', price: 49.99, stock: 25, active: true, featured: true,
    description: 'A timeless everyday handbag in soft faux leather, with a spacious interior and multiple compartments to keep your essentials organised.',
    image_url: img('classic-handbag'), created_at: '2026-09-02T10:00:00Z',
  },
  {
    id: 2, category_id: 1, name: 'Trendy Handbag', price: 54.99, stock: 18, active: true, featured: false,
    description: 'A bold orange handbag that adds a pop of colour to any outfit. Structured shape with a secure clasp.',
    image_url: img('trendy-handbag'), created_at: '2026-10-14T10:00:00Z',
  },
  {
    id: 3, category_id: 1, name: 'Canvas Tote Bag', price: 29.99, stock: 40, active: true, featured: false,
    description: 'A sturdy canvas tote with long handles — perfect for school, shopping or a day out.',
    image_url: img('canvas-tote-bag'), created_at: '2026-08-21T10:00:00Z',
  },
  {
    id: 4, category_id: 1, name: 'Mini Crossbody Bag', price: 34.99, stock: 3, active: true, featured: false,
    description: 'A compact crossbody bag with an adjustable strap. Just big enough for your phone, keys and wallet.',
    image_url: img('mini-crossbody-bag'), created_at: '2026-11-03T10:00:00Z',
  },

  // Watches
  {
    id: 5, category_id: 2, name: 'Leather Watch', price: 39.99, stock: 30, active: true, featured: true,
    description: 'A classic analogue watch with a dark dial and a brown faux-leather strap.',
    image_url: img('leather-watch'), created_at: '2026-09-10T10:00:00Z',
  },
  {
    id: 6, category_id: 2, name: 'Modern Watch', price: 44.99, stock: 22, active: true, featured: false,
    description: 'A clean, modern watch with a light dial and tan strap that suits both casual and smart outfits.',
    image_url: img('modern-watch'), created_at: '2026-10-28T10:00:00Z',
  },
  {
    id: 7, category_id: 2, name: 'Sport Digital Watch', price: 24.99, stock: 35, active: true, featured: false,
    description: 'A lightweight digital watch with a stopwatch and alarm — built for sports and everyday adventures.',
    image_url: img('sport-digital-watch'), created_at: '2026-07-30T10:00:00Z',
  },
  {
    id: 8, category_id: 2, name: 'Minimalist Steel Watch', price: 59.99, stock: 12, active: true, featured: false,
    description: 'A slim steel watch with a simple dial for people who like a minimal look.',
    image_url: img('minimalist-steel-watch'), created_at: '2026-11-12T10:00:00Z',
  },

  // Eyewear
  {
    id: 9, category_id: 3, name: 'Polarized Sunglasses', price: 19.99, stock: 50, active: true, featured: true,
    description: 'Classic black sunglasses with polarised lenses that reduce glare on sunny days.',
    image_url: img('polarized-sunglasses'), created_at: '2026-08-05T10:00:00Z',
  },
  {
    id: 10, category_id: 3, name: 'Round Retro Sunglasses', price: 22.99, stock: 26, active: true, featured: false,
    description: 'Round, retro-style sunglasses with a warm brown frame.',
    image_url: img('round-retro-sunglasses'), created_at: '2026-09-25T10:00:00Z',
  },
  {
    id: 11, category_id: 3, name: 'Aviator Sunglasses', price: 27.99, stock: 15, active: true, featured: false,
    description: 'Timeless aviator sunglasses with a lightweight frame and tinted lenses.',
    image_url: img('aviator-sunglasses'), created_at: '2026-10-08T10:00:00Z',
  },
  {
    id: 12, category_id: 3, name: 'Blue-Light Glasses', price: 17.99, stock: 0, active: true, featured: false,
    description: 'Clear-lens glasses designed for long hours in front of a screen.',
    image_url: img('blue-light-glasses'), created_at: '2026-11-01T10:00:00Z',
  },

  // Audio
  {
    id: 13, category_id: 4, name: 'Wireless Headphones', price: 49.99, stock: 20, active: true, featured: true,
    description: 'Comfortable over-ear wireless headphones with soft cushions and rich sound.',
    image_url: img('wireless-headphones'), created_at: '2026-09-18T10:00:00Z',
  },
  {
    id: 14, category_id: 4, name: 'Wireless Earbuds', price: 34.99, stock: 28, active: true, featured: false,
    description: 'Pocket-sized wireless earbuds with a charging case.',
    image_url: img('wireless-earbuds'), created_at: '2026-10-20T10:00:00Z',
  },
  {
    id: 15, category_id: 4, name: 'Portable Speaker', price: 29.99, stock: 16, active: true, featured: false,
    description: 'A compact speaker with big sound — take your music anywhere.',
    image_url: img('portable-speaker'), created_at: '2026-08-14T10:00:00Z',
  },
  {
    id: 16, category_id: 4, name: 'Kids Headphones', price: 15.99, stock: 10, active: false, featured: false,
    description: 'Colourful, volume-limited headphones for younger listeners. (Inactive — hidden from the store.)',
    image_url: img('kids-headphones'), created_at: '2026-06-30T10:00:00Z',
  },

  // Accessories
  {
    id: 17, category_id: 5, name: 'Classic Cap', price: 14.99, stock: 45, active: true, featured: true,
    description: 'A navy baseball cap with an adjustable strap and curved brim.',
    image_url: img('classic-cap'), created_at: '2026-09-05T10:00:00Z',
  },
  {
    id: 18, category_id: 5, name: 'Chain Bracelet', price: 12.99, stock: 38, active: true, featured: true,
    description: 'A polished steel chain bracelet that goes with everything.',
    image_url: img('chain-bracelet'), created_at: '2026-10-02T10:00:00Z',
  },
  {
    id: 19, category_id: 5, name: 'Leather Wallet', price: 19.99, stock: 24, active: true, featured: false,
    description: 'A slim faux-leather wallet with card slots and a coin pocket.',
    image_url: img('leather-wallet'), created_at: '2026-08-27T10:00:00Z',
  },
  {
    id: 20, category_id: 5, name: 'Woven Belt', price: 16.99, stock: 0, active: true, featured: false,
    description: 'A flexible woven belt with a simple metal buckle.',
    image_url: img('woven-belt'), created_at: '2026-11-08T10:00:00Z',
  },

  // Lifestyle
  {
    id: 21, category_id: 6, name: 'Steel Water Bottle', price: 18.99, stock: 33, active: true, featured: false,
    description: 'An insulated steel bottle that keeps drinks cold for hours.',
    image_url: img('steel-water-bottle'), created_at: '2026-09-29T10:00:00Z',
  },
  {
    id: 22, category_id: 6, name: 'Ceramic Coffee Mug', price: 12.99, stock: 27, active: true, featured: false,
    description: 'A chunky ceramic mug for your favourite hot drink.',
    image_url: img('ceramic-coffee-mug'), created_at: '2026-10-11T10:00:00Z',
  },
  {
    id: 23, category_id: 6, name: 'Travel Pouch', price: 13.99, stock: 31, active: true, featured: false,
    description: 'A zip-up pouch for chargers, cables and small travel items.',
    image_url: img('travel-pouch'), created_at: '2026-11-15T10:00:00Z',
  },
  {
    id: 24, category_id: 6, name: 'Desk Plant Pot', price: 14.99, stock: 14, active: false, featured: false,
    description: 'A small ceramic pot to brighten up your desk. (Inactive — hidden from the store.)',
    image_url: img('desk-plant-pot'), created_at: '2026-07-12T10:00:00Z',
  },
];
