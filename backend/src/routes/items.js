const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Utility to read data asynchronously (non-blocking)
async function readData() {
  const raw = await fs.readFile(DATA_PATH, 'utf8');
  return JSON.parse(raw);
}

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const data = await readData();
    const { limit, q, page, pageSize } = req.query;
    let results = data;

    if (q) {
      // Simple substring search (sub‑optimal)
      results = results.filter(item => item.name.toLowerCase().includes(String(q).toLowerCase()));
    }

    // Backward-compatible array response when no pagination requested
    if (!page && !pageSize) {
      if (limit) {
        const l = parseInt(limit);
        if (!Number.isNaN(l)) {
          results = results.slice(0, l);
        }
      }
      return res.json(results);
    }

    const currentPage = Math.max(parseInt(page || '1') || 1, 1);
    const perPage = Math.max(parseInt(pageSize || '10') || 10, 1);
    const total = results.length;
    const start = (currentPage - 1) * perPage;
    const end = start + perPage;
    const paged = results.slice(start, end);

    res.json({ items: paged, total, page: currentPage, pageSize: perPage, q: q || '' });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const item = data.find(i => i.id === parseInt(req.params.id));
    if (!item) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    const item = req.body || {};
    if (typeof item.name !== 'string' || !item.name.trim()) {
      const err = new Error('Name is required');
      err.status = 400;
      throw err;
    }
    if (typeof item.price !== 'number' || !Number.isFinite(item.price)) {
      const err = new Error('Price must be a finite number');
      err.status = 400;
      throw err;
    }
    if (item.category && typeof item.category !== 'string') {
      const err = new Error('Category must be a string');
      err.status = 400;
      throw err;
    }
    const data = await readData();
    item.id = Date.now();
    data.push(item);
    await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2));
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;