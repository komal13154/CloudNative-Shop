import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const API = import.meta.env.VITE_API_BASE || '';
function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/products`).then(r => { if (!r.ok) throw new Error('Could not load products'); return r.json(); })
      .then(setProducts).catch(e => setMessage(e.message));
  }, []);

  const add = id => setCart(current => ({ ...current, [id]: (current[id] || 0) + 1 }));
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = products.reduce((sum, p) => sum + p.price_cents * (cart[p.id] || 0), 0);

  async function checkout() {
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`${API}/api/orders`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, items: Object.entries(cart).filter(([, q]) => q > 0).map(([productId, quantity]) => ({ productId: Number(productId), quantity })) })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Order failed');
      setMessage(`Order ${body.id} created. Status: ${body.status}. The worker will process it shortly.`);
      setCart({});
    } catch (e) { setMessage(e.message); }
    finally { setBusy(false); }
  }

  return <main>
    <header><div><p className="eyebrow">CLOUD-NATIVE COMMERCE</p><h1>CloudNative Shop</h1><p>Useful gear for people who build reliable systems.</p></div><div className="cart">Cart <strong>{count}</strong></div></header>
    <section><h2>Featured products</h2><div className="products">{products.map(p => <article key={p.id}>
      <div className="product-icon">☁</div><h3>{p.name}</h3><p>{p.description}</p><div className="buy"><strong>${(p.price_cents / 100).toFixed(2)}</strong><button onClick={() => add(p.id)}>Add to cart</button></div>
      {cart[p.id] ? <small>Quantity: {cart[p.id]}</small> : null}
    </article>)}</div></section>
    <section className="checkout"><h2>Checkout</h2><label>Email for order updates<input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="you@example.com"/></label>
      <p className="total">Total: ${(total / 100).toFixed(2)}</p><button disabled={!count || !email.includes('@') || busy} onClick={checkout}>{busy ? 'Placing order…' : 'Place order'}</button>
      {message && <p role="status" className="message">{message}</p>}
    </section>
    <footer>Built as a Kubernetes cloud-native capstone demonstration.</footer>
  </main>;
}
createRoot(document.getElementById('root')).render(<App />);
