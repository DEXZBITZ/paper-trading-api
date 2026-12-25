// lib/generators.js

function fmt(n) {
  return Number(n).toFixed(8);
}

function fmtTime(date) {
  const d = new Date(date);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${mi}:${ss}`;
}

// Seeded pseudo-random so the same timestamp => same output
function seededRandom(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// Build order book deterministically for a given market + bucket
function buildOrderBook(market, bucket) {
  const price = market.lastprice;
  const spread = price * market.spreadPct;
  const buyPrice = Math.max(price - spread, 0.00000001);
  const sellPrice = price + spread;

  const buy = [];
  const sell = [];

  for (let i = 0; i < 8; i++) {
    const r1 = seededRandom(bucket + i * 7 + 1);
    const r2 = seededRandom(bucket + i * 7 + 2);
    buy.push({
      price: fmt(Math.max(buyPrice - i * spread, 0.00000001)),
      nums: fmt(+(r1 * 1.5 + 0.05).toFixed(8)),
    });
    sell.push({
      price: fmt(sellPrice + i * spread),
      nums: fmt(+(r2 * 1.5 + 0.05).toFixed(8)),
    });
  }

  buy.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
  sell.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));

  return { buy, sell };
}

// Build deterministic trade log for a given market + bucket
function buildTradeLog(market, count, bucket) {
  const trades = [];
  let price = market.lastprice;
  let ts = Date.now();

  for (let i = 0; i < count; i++) {
    ts -= Math.floor(seededRandom(bucket + i * 3) * 13000 + 2000);
    const drift = (seededRandom(bucket + i * 3 + 1) - 0.5) * 0.0004;
    price = Math.max(price * (1 + drift), 0.00000001);

    const type = seededRandom(bucket + i * 3 + 2) > 0.5 ? '1' : '2';
    const num = +(seededRandom(bucket + i * 3 + 3) * 1.2 + 0.01).toFixed(8);

    trades.push({
      addtime: fmtTime(ts),
      type,
      price: fmt(price),
      num: fmt(num),
      mum: fmt(num * price),
    });
  }

  return trades;
}

module.exports = { fmt, fmtTime, buildOrderBook, buildTradeLog };
