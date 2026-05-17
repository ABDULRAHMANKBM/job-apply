import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();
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
  const client = new Client({
    connectionString: databaseUrl,
    ssl: shouldUseSsl(databaseUrl) ? { rejectUnauthorized: false } : false
  });
  await client.connect();
  try {
    const now = await client.query('select now() as now');
    const tables = await client.query(`
      select table_name
      from information_schema.tables
      where table_schema = 'public'
      order by table_name;
    `);
    console.log('Connected successfully:', now.rows[0].now);
    console.log('Public tables:', tables.rows.map(row => row.table_name).join(', ') || '(none)');
  } finally {
    await client.end();
  }
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
