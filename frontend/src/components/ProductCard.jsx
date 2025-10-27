// components/ProductCard.jsx
import { Link } from "react-router-dom";
import { formatFromINR } from "../utils/money";
import { useCurrency } from "../hooks/useCurrency";

const DEFAULT_RATES = { INR: 1, USD: 0.012, EUR: 0.011, GBP: 0.0096 };

const COLOR_MAP = {
  Red: "#dc2626",
  Black: "#111827",
  Gold: "#f59e0b",
  Maroon: "#7f1d1d",
  Natural: "#d1bfa3",
  Peach: "#fda4af",
  Mint: "#99f6e4",
  Emerald: "#059669",
};

export default function ProductCard({
  p,
  currency: currencyProp,
  rates: ratesProp,
}) {
  const { currency: ctxCurrency, rates: ctxRates } = useCurrency();
  const currency = currencyProp ?? ctxCurrency ?? "INR";
  const rates = ratesProp ?? ctxRates ?? DEFAULT_RATES;

  // ✅ use slug for navigation
  const href = `/product/${p.slug}`;

  // ✅ image priority: supabase fields
  const imgA = p.images?.[0] || p.main_image_url || p.image_base || p.image;
  const imgB = p.images?.[1] || null;

  // ✅ price from Supabase columns
  const baseINR = typeof p.price_inr === "number" ? p.price_inr : 0;
  let priceDisplay = formatFromINR(baseINR, currency, rates);

  if (Array.isArray(p.variants) && p.variants.length > 0) {
    const xs = p.variants
      .map((v) => (typeof v.price_inr === "number" ? v.price_inr : baseINR))
      .filter((n) => Number.isFinite(n));
    if (xs.length) {
      const min = Math.min(...xs);
      const max = Math.max(...xs);
      priceDisplay =
        min === max
          ? formatFromINR(min, currency, rates)
          : `${formatFromINR(min, currency, rates)} – ${formatFromINR(
              max,
              currency,
              rates
            )}`;
    }
  }

  // ✅ MRP + discount
  const hasMrp = typeof p.mrp_inr === "number" && p.mrp_inr > baseINR;
  const mrpDisplay = hasMrp ? formatFromINR(p.mrp_inr, currency, rates) : null;
  const saveINR = hasMrp ? Math.max(0, p.mrp_inr - baseINR) : 0;
  const saveDisplay =
    saveINR > 0 ? formatFromINR(saveINR, currency, rates) : null;

  const colors = Array.isArray(p.colors) ? p.colors.slice(0, 4) : [];

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative block rounded-2xl p-[1.5px] bg-gradient-to-br from-amber-200/50 via-amber-100/20 to-transparent hover:from-amber-300/70 transition"
      aria-label={`${p.name}${priceDisplay ? ` — ${priceDisplay}` : ""}`}
    >
      <div className="rounded-2xl overflow-hidden bg-white border border-black/5 shadow-sm transition-all duration-300 group-hover:shadow-md">
        {/* media */}
        <div className="relative aspect-[4/5]">
          <img
            src={`${imgA}?w=1200&q=80&auto=format&fit=crop`}
            alt={p.name}
            className={`w-full h-full object-cover transition-all duration-700 ${
              imgB ? "group-hover:opacity-0" : "group-hover:scale-[1.03]"
            }`}
            loading="lazy"
            decoding="async"
          />
          {imgB && (
            <img
              src={`${imgB}?w=1200&q=80&auto=format&fit=crop`}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              loading="lazy"
              decoding="async"
            />
          )}

          {/* top-left badge */}
          {(p.is_new || p.is_limited) && (
            <span className="absolute left-2 top-2 rounded-full bg-white/90 backdrop-blur px-2 py-0.5 text-[11px] border border-black/10">
              {p.is_limited ? "Limited" : "New"}
            </span>
          )}

          {/* top-right price */}
          <span className="absolute top-2 right-2 rounded-full bg-black/65 text-white text-xs md:text-sm px-2 py-1 ring-1 ring-white/20 backdrop-blur">
            {priceDisplay}
          </span>

          {/* bottom meta glass bar */}
          <div className="absolute inset-x-2 bottom-2">
            <div className="rounded-xl bg-white/85 backdrop-blur border border-black/10 px-3 py-2 transition-all duration-300 group-hover:bg-white">
              <div className="flex items-center gap-2">
                <div className="min-w-0">
                  <div className="font-medium truncate">{p.name}</div>
                  <div className="text-[11px] text-black/60 flex items-center gap-2">
                    {p.fabric && <span>{p.fabric}</span>}
                    {mrpDisplay && (
                      <span className="line-through">{mrpDisplay}</span>
                    )}
                    {!!colors.length && (
                      <span className="inline-flex items-center gap-1">
                        {colors.map((c) => (
                          <span
                            key={c}
                            title={c}
                            className="h-2.5 w-2.5 rounded-full border border-black/10"
                            style={{
                              backgroundColor: COLOR_MAP[c] || "#e5e7eb",
                            }}
                          />
                        ))}
                        {Array.isArray(p.colors) && p.colors.length > 4 && (
                          <span className="text-[10px] text-black/50">
                            +{p.colors.length - 4}
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                </div>

                {saveDisplay && (
                  <span className="ml-auto shrink-0 rounded-full bg-emerald-50 text-emerald-700 text-[10px] px-2 py-0.5 border border-emerald-200">
                    Save {saveDisplay}
                  </span>
                )}
              </div>
              <span className="mt-1 block h-[2px] w-10 rounded-full bg-gradient-to-r from-amber-300 to-amber-600 group-hover:w-24 transition-all duration-500" />
            </div>
          </div>
        </div>
      </div>
    </a>
  );
}
