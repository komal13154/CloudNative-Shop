import pg from 'pg';
const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
const interval = Number(process.env.POLL_INTERVAL_MS || 3000);
let stopping = false;

async function processOne() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `SELECT id FROM orders WHERE status='pending' OR (status='failed' AND attempts < 3)
       ORDER BY created_at FOR UPDATE SKIP LOCKED LIMIT 1`
    );
    if (!result.rowCount) { await client.query('COMMIT'); return false; }
    const id = result.rows[0].id;
    await client.query("UPDATE orders SET status='processing', attempts=attempts+1, updated_at=NOW() WHERE id=$1", [id]);
    await client.query('COMMIT');

    // Replace this bounded demo operation with a real payment/fulfilment integration.
    await new Promise(resolve => setTimeout(resolve, 250));
    await pool.query("UPDATE orders SET status='completed', updated_at=NOW() WHERE id=$1 AND status='processing'", [id]);
    console.log(JSON.stringify({ level: 'info', event: 'order_completed', orderId: id }));
    return true;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    console.error(JSON.stringify({ level: 'error', message: error.message }));
    return false;
  } finally { client.release(); }
}

async function main() {
  console.log('Order worker started');
  while (!stopping) {
    const didWork = await processOne().catch(err => { console.error(err); return false; });
    if (!didWork) await new Promise(resolve => setTimeout(resolve, interval));
  }
  await pool.end();
}
process.on('SIGTERM', () => { stopping = true; });
process.on('SIGINT', () => { stopping = true; });
main().catch(err => { console.error(err); process.exit(1); });
