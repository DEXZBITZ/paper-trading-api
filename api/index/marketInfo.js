// api/index/marketInfo.js
const { getBtcPrice, getMarkets } = require('../../lib/market');
const { fmt } = require('../../lib/generators');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');

  try {
    const btcPrice = await getBtcPrice();
    const markets = getMarkets(btcPrice);

    // Deterministic daily change based on ticker
    const now = Date.now();
    const dayBucket = Math.floor(now / (24 * 60 * 60 * 1000));

    const list = Object.values(markets).map((m) => {
      const seed = m.ticker.length * 13 + dayBucket;
      const pseudo = Math.sin(seed) * 10000;
      const frac = pseudo - Math.floor(pseudo);

      const changePct =
        m.ticker === 'btc_usdt' ? +((frac - 0.5) * 5).toFixed(2) : 0;

      const prevClose =
        m.ticker === 'btc_usdt'
          ? m.lastprice / (1 + changePct / 100)
          : m.lastprice;

      return {
        id: m.id,
        ticker: m.ticker,
        lastprice: fmt(m.lastprice),
        buy_price: fmt(m.lastprice * (1 - m.spreadPct)),
        sell_price: fmt(m.lastprice * (1 + m.spreadPct)),
        '24hlaw': fmt(prevClose),
        '24hHigh': fmt(m.lastprice * 1.01),
        change: changePct,
        volume: m.volume,
      };
    });

    res.status(200).json({ status: 1, data: { market: list } });
  } catch (err) {
    console.error('[marketInfo] error:', err);
    res.status(500).json({ status: 0, msg: 'Internal error' });
  }
};
