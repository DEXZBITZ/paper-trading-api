// api/Exchange/activeorders/market/[market].js
const { getBtcPrice, getMarkets } = require('../../../../../lib/market');
const { buildOrderBook } = require('../../../../../lib/generators');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=20');

  try {
    const { market: ticker } = req.query;

    const btcPrice = await getBtcPrice();
    const markets = getMarkets(btcPrice);
    const m = markets[ticker];

    if (!m) {
      return res
        .status(404)
        .json({ status: 0, msg: `Unknown market: ${ticker}` });
    }

    const bucket = Math.floor(Date.now() / 10000); // 10s buckets
    const depth = buildOrderBook(m, bucket);

    res.status(200).json({
      status: 1,
      data: { depth },
    });
  } catch (err) {
    console.error('[activeorders] error:', err);
    res.status(500).json({ status: 0, msg: 'Internal error' });
  }
};
