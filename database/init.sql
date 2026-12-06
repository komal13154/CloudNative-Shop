CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY,
  customer_email TEXT NOT NULL,
  items JSONB NOT NULL,
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','completed','failed','expired')),
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO products (name, description, price_cents)
SELECT v.name, v.description, v.price_cents
FROM (VALUES
  ('Cloud Hoodie', 'A comfortable hoodie for cloud builders.', 3999),
  ('Kubernetes Mug', 'A mug for your daily kubectl commands.', 1499),
  ('DevOps Notebook', 'Keep your runbooks and ideas together.', 999)
) AS v(name, description, price_cents)
WHERE NOT EXISTS (SELECT 1 FROM products);
