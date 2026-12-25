// lib/config.js
module.exports = {
  BTC_API_URL:
    'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd',
  BTC_FALLBACK_PRICE: 47000,
  DXBE_PRICE: 1.0,
  USDI_PRICE: 1.0,
  CACHE_TTL_MS: 60 * 1000, // 60s
};
