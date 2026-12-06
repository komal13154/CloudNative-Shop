import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { v4 as uuidv4 } from 'uuid';
import client from 'prom-client';
import { pool, checkDatabase } from './db.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '1mb' }));

const registry = new client.Registry();
client.collectDefaultMetrics({ register: registry });
const httpRequests = new client.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status'],
  registers: [registry]
});
const httpDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route'],
  buckets: [0.005, 0.01, 0.05, 0.1, 0.3, 1, 3],
  registers: [registry]
});
app.use((req, res, next) => {
  const end = httpDuration.startTimer({ method: req.method, route: req.path });
  res.on('finish', () => {
    end();
    httpRequests.inc({ method: req.method, route: req.route?.path || req.path, status: String(res.statusCode) });
  });
  next();
});

app.get('/healthz', (_req, res) => res.status(200).json({ status: 'ok' }));
app.get('/readyz', async (_req, res) => {
  try { await checkDatabase(); res.status(200).json({ status: 'ready', database: 'connected' }); }
  catch { res.status(503).json({ status: 'not_ready', database: 'unavailable' }); }
});
app.get('/metrics', async (_req, res) => {
  res.set('Content-Type', registry.contentType);
  res.end(await registry.metrics());
});

app.get('/api/products', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT id, name, description, price_cents FROM products ORDER BY id');
    res.json(result.rows);
  } catch (err) { next(err); }
});

app.post('/api/orders', async (req, res, next) => {
  try {
    const { email, items } = req.body || {};
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !Array.isArray(items) || items.length < 1 || items.length > 20) {
      return res.status(400).json({ error: 'Provide a valid email and 1-20 order items.' });
    }
    const ids = items.map(x => Number(x.productId));
    const quantitiesValid = items.every(x => Number.isInteger(Number(x.quantity)) && Number(x.quantity) > 0 && Number(x.quantity) <= 20);
    if (!ids.every(Number.isInteger) || !quantitiesValid) return res.status(400).json({ error: 'Invalid order items.' });
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const products = await client.query('SELECT id, name, price_cents FROM products WHERE id = ANY($1::int[]) FOR SHARE', [ids]);
      const byId = new Map(products.rows.map(p => [p.id, p]));
      if (ids.some(id => !byId.has(id))) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'One or more products do not exist.' });
      }
      const normalized = items.map(x => ({ productId: Number(x.productId), quantity: Number(x.quantity), name: byId.get(Number(x.productId)).name }));
      const total = normalized.reduce((sum, x) => sum + byId.get(x.productId).price_cents * x.quantity, 0);
      const id = uuidv4();
      await client.query(
        'INSERT INTO orders (id, customer_email, items, total_cents, status) VALUES ($1,$2,$3,$4,$5)',
        [id, email, JSON.stringify(normalized), total, 'pending']
      );
      await client.query('COMMIT');
      res.status(201).json({ id, status: 'pending', total_cents: total });
    } catch (err) { await client.query('ROLLBACK'); throw err; }
    finally { client.release(); }
  } catch (err) { next(err); }
});

app.get('/api/orders/:id', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT id, customer_email, items, total_cents, status, created_at FROM orders WHERE id=$1', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Order not found.' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

app.use((err, _req, res, _next) => {
  console.error(JSON.stringify({ level: 'error', message: err.message }));
  res.status(500).json({ error: 'Internal server error.' });
});

export default app;
