// api/Exchange/lasttrades/market/[market]/limit/[limit].js
const { getBtcPrice, getMarkets } = require('../../../../../../lib/market');
const { buildTradeLog } = require('../../../../../../lib/generators');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=30');

  try {
    const { market: ticker, limit } = req.query;

    const btcPrice = await getBtcPrice();
    const markets = getMarkets(btcPrice);
    const m = markets[ticker];

    if (!m) {
      return res
        .status(404)
        .json({ status: 0, msg: `Unknown market: ${ticker}` });
    }

    const n = Math.min(Math.max(parseInt(limit) || 100, 1), 500);
    const bucket = Math.floor(Date.now() / 15000); // 15s buckets
    const tradelog = buildTradeLog(m, n, bucket);

    res.status(200).json({
      status: 1,
      data: { market: ticker, tradelog },
    });
  } catch (err) {
    console.error('[lasttrades] error:', err);
    res.status(500).json({ status: 0, msg: 'Internal error' });
  }
};
