// Applies new files from supabase/migrations to the database in DATABASE_URL (.env.local), in order.
// Applied files are recorded in private.migrations, so each one runs once.
// Never edit a migration that has been applied: add a new numbered file instead.
// Tables already created by hand in the SQL Editor? Record that file without running it:
//   npm run db:migrate -- --already-applied 0001_tables.sql
import { readdirSync, readFileSync } from 'node:fs';
import { config } from 'dotenv';
import pg from 'pg';

config({ path: '.env.local', quiet: true });
if (!process.env.DATABASE_URL) {
  console.error('Add DATABASE_URL to .env.local (Supabase: Connect, Session pooler).');
  process.exit(1);
}

const dir = 'supabase/migrations';
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query('create schema if not exists private');
  await client.query('create table if not exists private.migrations (name text primary key, applied_at timestamptz not null default now())');
  const flag = process.argv.indexOf('--already-applied');
  if (flag !== -1) {
    const name = process.argv[flag + 1];
    await client.query('insert into private.migrations (name) values ($1) on conflict do nothing', [name]);
    console.log(`recorded ${name} as already applied (not run)`);
  }
  const done = new Set((await client.query('select name from private.migrations')).rows.map((r) => r.name));
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  let count = 0;
  for (const file of files) {
    if (done.has(file)) continue;
    await client.query('begin');
    try {
      await client.query(readFileSync(`${dir}/${file}`, 'utf8'));
      await client.query('insert into private.migrations (name) values ($1)', [file]);
      await client.query('commit');
      console.log(`applied  ${file}`);
      count += 1;
    } catch (error) {
      await client.query('rollback');
      console.error(`FAILED   ${file}: ${error.message}`);
      process.exitCode = 1;
      break;
    }
  }
  if (count === 0 && !process.exitCode) console.log('Nothing new to apply.');
} finally {
  await client.end();
}
