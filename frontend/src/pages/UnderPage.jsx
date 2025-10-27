// src/pages/UnderPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Sparkles, SlidersHorizontal, Search, ArrowRight } from "lucide-react";
import { supabase } from "../lib/supabase";

import ProductCard from "../components/ProductCard";
import { Header, RegionBanner, Footer } from "./Homepage";

import { useRegion } from "../hooks/useRegion";

import { currencyMeta, underLabel, capINRFor } from "../utils/priceBuckets";

// merge from existing mocks (adjust paths if different)
// import newData from "../mocks/new.json";
import festiveData from "../mocks/festive.json";
import { useCurrency } from "../hooks/useCurrency";

export default function UnderPage() {
  useEffect(() => {
    document.title = "Under — Sambalpuri Vastra";
  }, []);

  const { region } = useRegion();
  const { currency, rates, setCurrency } = useCurrency();

  // currency-aware defaults & tiers
  const meta = currencyMeta(currency);
  const [capCurrency, setCapCurrency] = useState(meta.cap);

  useEffect(() => {
    // when currency changes, reset to that currency's default cap
    setCapCurrency(currencyMeta(currency).cap);
  }, [currency]);

  const capINR = useMemo(
    () => capINRFor(currency, capCurrency, rates),
    [currency, capCurrency, rates]
  );

  // -------- combine product pools (front-end only) --------
  const pool = useMemo(() => {
    const map = new Map();
    const push = (arr) => Array.isArray(arr) && arr.forEach((p) => map.set(p.id, p));
    // push(newData.products);
    push(dbProducts);       
    push(festiveData.products);
    return Array.from(map.values());
  }, [dbProducts]);

  // ---------- filters ----------
  const [q, setQ] = useState("");
  const [dbProducts, setDbProducts] = useState([]);
  const [fabric, setFabric] = useState("");
  const [color, setColor] = useState("");
  const [sort, setSort] = useState("price_low"); // people expect budget pages to show cheapest first

  useEffect(() => {
  const fetchFromSupabase = async () => {
    const { data, error } = await supabase
      .from("products") // your table name
      .select("*");     // you can customize fields here

    if (error) {
      console.error("Supabase fetch error:", error);
    } else {
      setDbProducts(data);
    }
  };

  fetchFromSupabase();
}, []);

  const fabrics = useMemo(
    () => Array.from(new Set(pool.map((p) => p.fabric).filter(Boolean))),
    [pool]
  );
  const colors = useMemo(
    () => Array.from(new Set(pool.flatMap((p) => p.colors || []).filter(Boolean))),
    [pool]
  );

  const products = useMemo(() => {
    let list = pool
      // price cap filter (compare against INR; UI shows currency-aware label)
      .filter((p) => (p.priceINR || 0) <= capINR);

    if (q.trim()) {
      const k = q.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(k) ||
          (p.fabric || "").toLowerCase().includes(k) ||
          (p.colors || []).some((c) => c.toLowerCase().includes(k)) ||
          (p.occasion || []).some((o) => o.toLowerCase().includes(k))
      );
    }
    if (fabric) list = list.filter((p) => p.fabric === fabric);
    if (color) list = list.filter((p) => (p.colors || []).includes(color));

    if (sort === "price_high") {
      list.sort((a, b) => (b.priceINR || 0) - (a.priceINR || 0));
    } else if (sort === "new") {
      list.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
    } else {
      // default: low to high
      list.sort((a, b) => (a.priceINR || 0) - (b.priceINR || 0));
    }

    return list;
  }, [pool, capINR, q, fabric, color, sort]);

  // chips (tiers) from currency meta
  const tiers = meta.tiers;

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Header region={region} currency={currency} setCurrency={setCurrency} />
      <RegionBanner region={region} />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* HERO */}
        <section className="relative overflow-hidden rounded-3xl border border-amber-100/70 bg-white mb-8">
          <img
            src="/assets/banners/under-hero.jpg"
            alt="Budget-friendly festive and everyday sarees"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(80% 70% at 70% 30%, rgba(91,14,45,0.28) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0.6) 100%)",
            }}
          />
          <div
            className="absolute bottom-0 left-0 right-0 h-[2px]"
            style={{ background: "linear-gradient(90deg,#C19A6B,#E1C699,#C19A6B)" }}
          />
          <div className="relative px-6 md:px-10 py-12 md:py-16 text-white">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-medium bg-white/15 backdrop-blur border border-white/25">
              <Sparkles size={14} className="text-[#E1C699]" />
              Budget Finds
            </div>
            <h1 className="mt-3 text-3xl md:text-4xl font-semibold tracking-wide">
              {underLabel(currency)}
            </h1>
            <p className="text-white/90 mt-2 max-w-xl">
              Handpicked weaves that go easy on the pocket—prices shown in your currency.
            </p>
            {/* quick tiers */}
            <div className="mt-5 flex flex-wrap gap-2">
              {tiers.map((t) => (
                <button
                  key={t}
                  onClick={() => setCapCurrency(t)}
                  className={`px-4 py-1.5 rounded-full text-sm border ${
                    capCurrency === t
                      ? "bg-white text-black border-white"
                      : "bg-white/10 text-white border-white/25 hover:bg-white/15"
                  }`}
                >
                  Under {currencyMeta(currency).sym}
                  {t}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* FILTER BAR */}
        <section
          id="filters"
          className="mb-6 rounded-2xl border border-amber-100/70 bg-white/90 backdrop-blur px-3 py-3"
        >
          <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-2 top-1/2 -translate-y-1/2 text-black/50"
                />
                <input
                  className="pl-8 pr-3 py-2 rounded-full border border-black/10 bg-white w-72"
                  placeholder="Search budget picks…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
              <select
                className="px-3 py-2 rounded-full border bg-white"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
              >
                <option value="">Any Fabric</option>
                {fabrics.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <select
                className="px-3 py-2 rounded-full border bg-white"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              >
                <option value="">Any Color</option>
                {colors.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal size={16} className="opacity-60" />
              <select
                className="px-3 py-2 rounded-full border bg-white"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="new">Newest</option>
              </select>

              {(q || fabric || color || sort !== "price_low") && (
                <button
                  onClick={() => {
                    setQ("");
                    setFabric("");
                    setColor("");
                    setSort("price_low");
                  }}
                  className="px-3 py-2 rounded-full border bg-white"
                  title="Reset filters"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* active cap note */}
          <div className="mt-2 text-xs text-black/60">
            Showing items priced ≤ {currencyMeta(currency).sym}
            {capCurrency} (≈ {capINR.toLocaleString("en-IN")} INR using current rates)
          </div>
        </section>

        {/* RESULTS */}
        <section id="all">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl md:text-2xl font-semibold">
              {underLabel(currency)}
            </h2>
            <div className="text-sm text-black/60">{products.length} items</div>
          </div>

          {products.length === 0 ? (
            <div className="grid place-items-center py-16 text-center rounded-2xl border border-black/10 bg-white">
              <div className="text-2xl font-semibold">No matches in this price</div>
              <p className="text-black/60 mt-1">
                Try a higher cap or clear filters.
              </p>
              <button
                onClick={() => {
                  setQ("");
                  setFabric("");
                  setColor("");
                  setSort("price_low");
                  setCapCurrency(meta.cap);
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 border"
              >
                Reset <ArrowRight size={14} />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-stretch">
              {products.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
