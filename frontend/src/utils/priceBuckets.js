// src/utils/priceBuckets.js
const DEFAULTS = {
  INR: { sym: "₹", cap: 1999, tiers: [999, 1999, 2999] },
  USD: { sym: "$", cap: 50,   tiers: [35, 50, 75] },
  EUR: { sym: "€", cap: 45,   tiers: [30, 45, 65] },
  GBP: { sym: "£", cap: 40,   tiers: [25, 40, 60] },
};

export function currencyMeta(currency) {
  return DEFAULTS[currency] || DEFAULTS.INR;
}

export function underLabel(currency) {
  const { sym, cap } = currencyMeta(currency);
  return `Under ${sym}${cap}`;
}

/** Convert a currency cap (e.g., $50) to INR using your rates (1 INR = rate[currency]) */
export function capINRFor(currency, capCurrency, rates) {
  if (currency === "INR") return capCurrency;
  const rate = (rates && rates[currency]) || 0;
  if (!rate || rate <= 0) return Infinity;
  // capCurrency (e.g. $50) ÷ (INR->USD rate e.g. 0.012) = INR cap
  return Math.floor(capCurrency / rate);
}
