import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Same security headers as public/_headers (used by Cloudflare Pages), so `npm run preview` behaves like the live website.
// Like Cloudflare Pages, `vite preview` answers unknown addresses with index.html (SPA fallback).
const securityHeaders = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://*.supabase.co; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

// Vite = the tool that runs the local dev server and builds the website.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  preview: {
    port: 4173,
    headers: securityHeaders,
  },
  build: {
    sourcemap: false, // don't publish source maps
  },
  // Settings for Vitest (our automated logic tests)
  test: {
    environment: 'node',
    include: ['src/**/*.test.js', 'scripts/**/*.test.js'],
  },
});
