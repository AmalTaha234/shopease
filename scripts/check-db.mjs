// Runs supabase/checks/check-db.sql against DATABASE_URL (.env.local) and prints each PASS or FAIL.
// The checks run inside a transaction that is rolled back: nothing is saved.
import { readFileSync } from 'node:fs';
import { config } from 'dotenv';
import pg from 'pg';

config({ path: '.env.local', quiet: true });
if (!process.env.DATABASE_URL) {
  console.error('Add DATABASE_URL to .env.local (Supabase: Connect, Session pooler).');
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
let passed = false;
client.on('notice', (notice) => {
  console.log(notice.message);
  if (notice.message === 'ALL CHECKS PASSED') passed = true;
});
await client.connect();
try {
  await client.query(readFileSync('supabase/checks/check-db.sql', 'utf8'));
} catch (error) {
  console.error(`The checks could not run: ${error.message}`);
} finally {
  await client.end();
}
process.exitCode = passed ? 0 : 1;
