// lib/market.js
const axios = require('axios');
const CONFIG = require('./config');

// In-memory cache (warm lambda reuse)
let cache = { price: null, ts: 0 };

async function getBtcPrice() {
  const now = Date.now();
  if (cache.price && now - cache.ts < CONFIG.CACHE_TTL_MS) {
    return cache.price;
  }

  try {
    const res = await axios.get(CONFIG.BTC_API_URL, { timeout: 5000 });
    const price = res.data?.bitcoin?.usd;
    if (price && typeof price === 'number') {
      cache = { price, ts: now };
      return price;
    }
  } catch (err) {
    console.warn('[WARN] BTC API failed:', err.message);
  }

  // Stale cache fallback, then hard fallback
  if (cache.price) return cache.price;
  return CONFIG.BTC_FALLBACK_PRICE;
}

// Deterministic market definitions
function getMarkets(btcPrice) {
  return {
    btc_usdt: {
      id: '1',
      ticker: 'btc_usdt',
      lastprice: btcPrice,
      volume: 12345.6789,
      spreadPct: 0.0005,
    },
    dxbe_usdt: {
      id: '22',
      ticker: 'dxbe_usdt',
      lastprice: CONFIG.DXBE_PRICE,
      volume: 15996.349159,
      spreadPct: 0.002,
    },
    usdi_usdt: {
      id: '36',
      ticker: 'usdi_usdt',
      lastprice: CONFIG.USDI_PRICE,
      volume: 179900,
      spreadPct: 0.002,
    },
  };
}

module.exports = { getBtcPrice, getMarkets };
