// Netlify Function: get-rates
const manualRates = require("../../manual-rates.json");

async function fetchQuidax() {
  const out = [];
  try {
    const res = await fetch("https://app.quidax.io/api/v1/markets/tickers", {
      headers: { accept: "application/json" }
    });
    if (!res.ok) throw new Error(`Quidax responded ${res.status}`);
    const json = await res.json();
    const tickers = json.data || {};

    const marketsToAssets = {
      usdtngn: "USDT",
      btcngn: "BTC",
      ethngn: "ETH"
    };

    for (const [market, asset] of Object.entries(marketsToAssets)) {
      const entry = tickers[market];
      const sell = entry && entry.ticker && entry.ticker.sell;
      if (sell) {
        out.push({
          platform: "Quidax",
          asset,
          sellRate: parseFloat(sell),
          url: "https://www.quidax.io",
          updatedAt: new Date().toISOString(),
          source: "live"
        });
      }
    }
  } catch (err) {
    console.error("Quidax fetch failed:", err.message);
  }
  return out;
}

exports.handler = async function () {
  const live = await Promise.all([fetchQuidax()]);
  const results = live.flat();

  manualRates.forEach((r) => {
    results.push({ ...r, source: "manual" });
  });

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=60"
    },
    body: JSON.stringify({
      fetchedAt: new Date().toISOString(),
      rates: results
    })
  };
};
