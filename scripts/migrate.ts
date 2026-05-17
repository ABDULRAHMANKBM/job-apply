import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();
import fs from 'node:fs/promises';
import path from 'node:path';
import { Client } from 'pg';

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env variable: ${name}`);
  return value;
}

function shouldUseSsl(databaseUrl: string) {
  if (process.env.DB_SSL === 'false') return false;
  if (process.env.DB_SSL === 'true') return true;
  return !databaseUrl.includes('localhost') && !databaseUrl.includes('127.0.0.1');
}

async function main() {
  const databaseUrl = required('DATABASE_URL');
  const migrationsDir = path.join(process.cwd(), 'migrations');
  const files = (await fs.readdir(migrationsDir))
    .filter(file => file.endsWith('.sql'))
    .sort();

  if (!files.length) throw new Error('No SQL migration files found in ./migrations');

  const client = new Client({
    connectionString: databaseUrl,
    ssl: shouldUseSsl(databaseUrl) ? { rejectUnauthorized: false } : false
  });

  await client.connect();

  try {
    await client.query(`
      create table if not exists public.schema_migrations (
        id text primary key,
        checksum text not null,
        executed_at timestamptz not null default now()
      );
    `);

    const { rows } = await client.query<{ id: string }>('select id from public.schema_migrations order by id');
    const executed = new Set(rows.map(row => row.id));

    for (const file of files) {
      if (executed.has(file)) {
        console.log(`✓ skipped ${file}`);
        continue;
      }

      const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8');
      const checksum = Buffer.from(sql).toString('base64').slice(0, 64);

      console.log(`→ running ${file}`);
      await client.query('begin');
      try {
        await client.query(sql);
        await client.query('insert into public.schema_migrations (id, checksum) values ($1, $2)', [file, checksum]);
        await client.query('commit');
        console.log(`✓ applied ${file}`);
      } catch (error) {
        await client.query('rollback');
        throw error;
      }
    }

    console.log('Database migrations complete.');
  } finally {
    await client.end();
  }
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
