import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import db from './db.js';
import { generateCaptions, chatReply } from './ai.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Shop routes
app.get('/api/shop/:id', (req, res) => {
  const shop = db.prepare('SELECT * FROM shops WHERE id = ?').get(req.params.id);
  if (!shop) return res.status(404).json({ error: 'Shop not found' });
  res.json(shop);
});

app.put('/api/shop/:id', (req, res) => {
  const { name, address, timings, delivery_available } = req.body;
  const existing = db.prepare('SELECT * FROM shops WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Shop not found' });

  db.prepare(`
    UPDATE shops SET
      name = COALESCE(?, name),
      address = COALESCE(?, address),
      timings = COALESCE(?, timings),
      delivery_available = COALESCE(?, delivery_available)
    WHERE id = ?
  `).run(name ?? null, address ?? null, timings ?? null, delivery_available ?? null, req.params.id);

  const updated = db.prepare('SELECT * FROM shops WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// Inventory routes
app.get('/api/inventory', (req, res) => {
  const shopId = req.query.shop_id || 1;
  const items = db.prepare('SELECT * FROM inventory WHERE shop_id = ?').all(shopId);
  res.json(items);
});

app.post('/api/inventory', (req, res) => {
  const { name, description, price, quantity, low_stock_threshold, unit, shop_id } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  const result = db.prepare(`
    INSERT INTO inventory (name, description, price, quantity, low_stock_threshold, unit, shop_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    name,
    description || '',
    price || 0,
    quantity || 0,
    low_stock_threshold || 5,
    unit || 'pcs',
    shop_id || 1
  );

  const item = db.prepare('SELECT * FROM inventory WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(item);
});

app.put('/api/inventory/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM inventory WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Item not found' });

  const { name, description, price, quantity, low_stock_threshold, unit } = req.body;

  db.prepare(`
    UPDATE inventory SET
      name = COALESCE(?, name),
      description = COALESCE(?, description),
      price = COALESCE(?, price),
      quantity = COALESCE(?, quantity),
      low_stock_threshold = COALESCE(?, low_stock_threshold),
      unit = COALESCE(?, unit)
    WHERE id = ?
  `).run(name ?? null, description ?? null, price ?? null, quantity ?? null, low_stock_threshold ?? null, unit ?? null, req.params.id);

  const updated = db.prepare('SELECT * FROM inventory WHERE id = ?').get(req.params.id);
  res.json(updated);
});

app.delete('/api/inventory/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM inventory WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Item not found' });

  db.prepare('DELETE FROM inventory WHERE id = ?').run(req.params.id);
  res.json({ message: 'Item deleted' });
});

// Post generation route
app.post('/api/posts/generate', async (req, res) => {
  const { note, shop_id } = req.body;
  if (!note) return res.status(400).json({ error: 'Note is required' });

  try {
    const shopId = shop_id || 1;
    const items = db.prepare('SELECT * FROM inventory WHERE shop_id = ?').all(shopId);
    const inventoryContext = items.length > 0
      ? items.map(i => `${i.name} - ₹${i.price} (stock: ${i.quantity})`).join(', ')
      : '';

    const captions = await generateCaptions(note, inventoryContext);
    res.json({ captions });
  } catch (err) {
    console.error('Post generation error:', err);
    res.status(500).json({ error: 'Failed to generate captions' });
  }
});

// Chat routes
app.post('/api/chat/message', async (req, res) => {
  const { message, shop_id } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  const shopId = shop_id || 1;

  try {
    const items = db.prepare('SELECT * FROM inventory WHERE shop_id = ?').all(shopId);

    db.prepare(`
      INSERT INTO chat_history (shop_id, role, message) VALUES (?, 'customer', ?)
    `).run(shopId, message);

    const reply = await chatReply(message, items);

    db.prepare(`
      INSERT INTO chat_history (shop_id, role, message) VALUES (?, 'ai', ?)
    `).run(shopId, reply);

    res.json({ reply });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

app.get('/api/chat/history', (req, res) => {
  const shopId = req.query.shop_id || 1;
  const history = db.prepare(
    'SELECT * FROM chat_history WHERE shop_id = ? ORDER BY timestamp ASC'
  ).all(shopId);
  res.json(history);
});

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webDistPath = path.resolve(__dirname, '../../web/dist');

if (fs.existsSync(webDistPath)) {
  app.use(express.static(webDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(webDistPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Dukaan AI backend running on http://localhost:${PORT}`);
  const hasKey = process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_key_here';
  if (!hasKey) {
    console.log('[!] No GROQ_API_KEY set — running in mock mode (demo responses)');
  }
});
