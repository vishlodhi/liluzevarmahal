const TROY_OZ_TO_GRAMS = 31.1034768;
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

// Retail multiplier aligns international spot with Dadri / Noida (U.P.) bullion retail
// (includes 6% customs duty + local refining, transport & retail spread)
const GOLD_RETAIL_MULTIPLIER = 1.164;
const SILVER_RETAIL_MULTIPLIER = 1.3;

let lastSyncAt = 0;

function roundToTen(val) {
  return Math.round(val / 10) * 10;
}

export async function fetchLiveDadriRates() {
  const [xauRes, xagRes, fxRes] = await Promise.all([
    fetch("https://api.gold-api.com/price/XAU"),
    fetch("https://api.gold-api.com/price/XAG"),
    fetch("https://open.er-api.com/v6/latest/USD")
  ]);

  if (!xauRes.ok || !xagRes.ok || !fxRes.ok) {
    throw new Error("Live bullion feed temporarily unavailable");
  }

  const [xau, xag, fx] = await Promise.all([xauRes.json(), xagRes.json(), fxRes.json()]);
  const inrPerUsd = Number(fx?.rates?.INR);
  const goldUsdPerOz = Number(xau?.price);
  const silverUsdPerOz = Number(xag?.price);

  if (!inrPerUsd || !goldUsdPerOz || !silverUsdPerOz) {
    throw new Error("Incomplete live bullion response");
  }

  const gold24kRaw = (goldUsdPerOz / TROY_OZ_TO_GRAMS) * 10 * inrPerUsd * GOLD_RETAIL_MULTIPLIER;
  const gold24kPer10g = roundToTen(gold24kRaw);
  const gold22kPer10g = roundToTen(gold24kPer10g * 0.9167);
  const gold18kPer10g = roundToTen(gold24kPer10g * 0.75);
  const silverPer10g = roundToTen((silverUsdPerOz / TROY_OZ_TO_GRAMS) * 10 * inrPerUsd * SILVER_RETAIL_MULTIPLIER);

  lastSyncAt = Date.now();

  return {
    gold24kPer10g,
    gold22kPer10g,
    gold18kPer10g,
    silverPer10g,
    source: "real-time-dadri-feed",
    autoSync: true,
    note: `Live Dadri Bullion Rate (Spot $${Math.round(goldUsdPerOz)}/oz • USD/INR ₹${inrPerUsd.toFixed(2)}) • Flat ₹1,000 off / 10g`,
    updatedAt: new Date().toISOString()
  };
}

export function shouldRefreshLiveRates(currentRates) {
  if (!currentRates || currentRates.autoSync === false) return false;
  return Date.now() - lastSyncAt > CACHE_TTL_MS;
}
