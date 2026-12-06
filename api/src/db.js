import pg from 'pg';
const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.DB_POOL_SIZE || 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 3000,
  ssl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: true } : undefined
});

export async function checkDatabase() {
  await pool.query('SELECT 1');
}
