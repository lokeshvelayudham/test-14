const express = require('express');
const fs = require('fs');
const fsp = require('fs').promises;
const path = require('path');
const { mean } = require('../utils/stats');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// In-memory cache for stats
let cachedStats = null;
let cachedMtimeMs = 0;
let isWatching = false;

function startWatchingDataFile() {
  if (isWatching) return;
  try {
    fs.watch(DATA_PATH, { persistent: false }, () => {
      cachedStats = null;
      cachedMtimeMs = 0;
    });
    isWatching = true;
  } catch (_) {
    // If fs.watch isn't supported in env, gracefully ignore
  }
}

async function computeStats() {
  const raw = await fsp.readFile(DATA_PATH, 'utf8');
  const items = JSON.parse(raw);
  const prices = items.map(i => i.price);
  return {
    total: items.length,
    averagePrice: prices.length ? mean(prices) : 0
  };
}

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    startWatchingDataFile();
    if (cachedStats) {
      return res.json(cachedStats);
    }
    const stats = await computeStats();
    cachedStats = stats;
    return res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;