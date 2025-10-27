export function formatFromINR(priceINR, currency="INR", rates={INR:1,USD:0.012,EUR:0.011,GBP:0.0096}) {
  const v = (priceINR || 0) * (rates?.[currency] ?? 1);
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency", currency
  }).format(v);
}
