import React, { useEffect, useMemo, useState } from "react";
import {
  Sparkles,
  ArrowRight,
  SlidersHorizontal,
  Search,
  X,
  Filter,
  ChevronDown,
  PartyPopper,
} from "lucide-react";

import { Header, RegionBanner, Footer } from "./Homepage";
import ProductCard from "../components/ProductCard";

import { useCurrency } from "../hooks/useCurrency";
import { useRegion } from "../hooks/useRegion";

import data from "../mocks/festive.json"; // ← adjust path if needed

export default function FestivePage() {
  useEffect(() => {
    document.title = "Festive – Sambalpuri Vastra";
  }, []);

  // global state shared with header
  const { currency, setCurrency } = useCurrency();
  const { region } = useRegion();

  // JSON payload
  const hero = data?.hero ?? {
    title: "Festive Collection",
    subtitle: "Rich zari, celebratory hues, handpicked for weddings & festivals",
    image: "/assets/banners/festive-hero.jpg",
  };
  const allProducts = Array.isArray(data?.products) ? data.products : [];

  // ---------- local state ----------
  const [q, setQ] = useState("");
  const [fabric, setFabric] = useState("");
  const [color, setColor] = useState("");
  const [occasion, setOccasion] = useState("");
  const [priceBucket, setPriceBucket] = useState(""); // "", "u1999", "2to3999", "4to6999", "7p"
  const [sort, setSort] = useState("new"); // new | price_low | price_high
  const [theme, setTheme] = useState(""); // "", "red_gold", "pastels", "banarasi", "kanjivaram"

  // ---------- derived options ----------
  const fabrics = useMemo(
    () => Array.from(new Set(allProducts.map((p) => p.fabric).filter(Boolean))),
    [allProducts]
  );
  const colors = useMemo(
    () =>
      Array.from(
        new Set(allProducts.flatMap((p) => p.colors || []).filter(Boolean))
      ),
    [allProducts]
  );
  const occasions = useMemo(
    () =>
      Array.from(
        new Set(
          allProducts.flatMap((p) => p.occasion || []).filter(Boolean)
        )
      ),
    [allProducts]
  );

  // Editor’s Picks (keep JSON order)
  const editorsPicks = useMemo(() => {
    const ids = Array.isArray(data?.editorsPicks) ? data.editorsPicks : [];
    const byId = new Map(allProducts.map((p) => [p.id, p]));
    return ids.map((id) => byId.get(id)).filter(Boolean);
  }, [allProducts]);

  // ---------- helpers ----------
  const priceMatch = (priceINR = 0, bucket = "") => {
    if (!bucket) return true;
    if (bucket === "u1999") return priceINR < 1999;
    if (bucket === "2to3999") return priceINR >= 2000 && priceINR <= 3999;
    if (bucket === "4to6999") return priceINR >= 4000 && priceINR <= 6999;
    if (bucket === "7p") return priceINR >= 7000;
    return true;
  };

  const themeDefs = {
    red_gold: (p) => (p.colors || []).some((c) => ["Red", "Gold"].includes(c)),
    pastels: (p) =>
      (p.colors || []).some((c) =>
        ["Peach", "Mint", "Blush", "Lavender", "Powder Blue", "Pastel"].some(
          (k) => c.toLowerCase().includes(k.toLowerCase())
        )
      ),
    banarasi: (p) =>
      /banarasi/i.test(p.name || "") ||
      /zari/i.test(p.name || "") ||
      (p.fabric || "") === "Silk",
    kanjivaram: (p) =>
      /kanji|kanjivaram/i.test(p.name || "") ||
      (p.weave || "").toLowerCase() === "kanjivaram",
  };

  const anyActive =
    Boolean(q || fabric || color || occasion || priceBucket || theme) ||
    sort !== "new";

  // ---------- filtering + sorting ----------
  const products = useMemo(() => {
    let list = [...allProducts];

    // theme first (reduces early)
    if (theme && themeDefs[theme]) {
      list = list.filter(themeDefs[theme]);
    }

    if (q.trim()) {
      const k = q.trim().toLowerCase();
      list = list.filter(
        (p) =>
          (p.name || "").toLowerCase().includes(k) ||
          (p.fabric || "").toLowerCase().includes(k) ||
          (p.colors || []).some((c) => c.toLowerCase().includes(k)) ||
          (p.occasion || []).some((o) => o.toLowerCase().includes(k))
      );
    }
    if (fabric) list = list.filter((p) => p.fabric === fabric);
    if (color) list = list.filter((p) => (p.colors || []).includes(color));
    if (occasion)
      list = list.filter((p) => (p.occasion || []).includes(occasion));
    if (priceBucket)
      list = list.filter((p) => priceMatch(p.priceINR, priceBucket));

    if (sort === "price_low") {
      list.sort((a, b) => (a.priceINR || 0) - (b.priceINR || 0));
    } else if (sort === "price_high") {
      list.sort((a, b) => (b.priceINR || 0) - (a.priceINR || 0));
    } else {
      list.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
    }

    return list;
  }, [
    allProducts,
    q,
    fabric,
    color,
    occasion,
    priceBucket,
    sort,
    theme,
    themeDefs,
  ]);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Header region={region} currency={currency} setCurrency={setCurrency} />
      <RegionBanner region={region} />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* HERO: single, rich */}
        <section className="relative overflow-hidden rounded-3xl border border-amber-100/70 bg-white mb-8">
          <img
            src={hero.image}
            alt="Festive collection"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(80% 70% at 70% 30%, rgba(91,14,45,0.3) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0.6) 100%)",
            }}
          />
          <div
            className="absolute bottom-0 left-0 right-0 h-[2px]"
            style={{
              background: "linear-gradient(90deg,#C19A6B,#E1C699,#C19A6B)",
            }}
          />
          <div className="relative px-6 md:px-10 py-12 md:py-16 text-white">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-medium bg-white/15 backdrop-blur border border-white/25">
              <PartyPopper size={14} className="text-[#E1C699]" />
              Festive Edit
            </div>
            <h1 className="mt-3 text-3xl md:text-4xl font-semibold tracking-wide">
              {hero.title}
            </h1>
            <p className="text-white/90 mt-2 max-w-xl">{hero.subtitle}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="#all"
                className="px-5 py-2.5 rounded-full text-black font-medium"
                style={{
                  background: "linear-gradient(90deg,#E1C699,#C19A6B)",
                }}
              >
                Shop the collection
              </a>
              <a
                href="#filters"
                className="px-5 py-2.5 rounded-full border border-white/30 bg-white/10 text-white hover:bg-white/15"
              >
                Refine by fabric
              </a>
            </div>
          </div>
        </section>

        {/* THEMES (quick chips) */}
        <section className="mb-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "", label: "All themes" },
              { key: "red_gold", label: "Red & Gold" },
              { key: "pastels", label: "Pastels" },
              { key: "banarasi", label: "Banarasi" },
              { key: "kanjivaram", label: "Kanjivaram" },
            ].map((t) => {
              const active = theme === t.key;
              return (
                <button
                  key={t.key || "all"}
                  onClick={() => setTheme(t.key)}
                  className={`px-3 py-1.5 rounded-full border text-sm transition ${
                    active
                      ? "bg-gradient-to-r from-amber-200 to-amber-300 border-amber-300"
                      : "bg-white border-black/10 hover:bg-black/5"
                  }`}
                  aria-pressed={active}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* FILTER BAR (enhanced) */}
        <section id="filters" className="mb-8 sticky top-[64px] z-30">
          <div className="rounded-2xl border border-amber-100/70 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/70 shadow-sm">
            {/* top row */}
            <div className="p-3 md:p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              {/* left cluster */}
              <div className="flex flex-1 flex-wrap items-center gap-2">
                {/* search */}
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-black/50"
                    aria-hidden="true"
                  />
                  <input
                    className="pl-9 pr-3 py-2 rounded-full border border-black/10 bg-white w-72 max-w-full focus:outline-none focus:ring-2 focus:ring-[#C19A6B]/30"
                    placeholder="Search festive weaves…"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    aria-label="Search"
                  />
                  {q && (
                    <button
                      aria-label="Clear search"
                      onClick={() => setQ("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-black/5"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* fabric */}
                <SelectPill
                  icon={<Filter size={14} />}
                  value={fabric}
                  onChange={setFabric}
                  label="Any Fabric"
                  options={fabrics}
                  ariaLabel="Filter by fabric"
                />

                {/* color */}
                <SelectPill
                  icon={<SlidersHorizontal size={14} />}
                  value={color}
                  onChange={setColor}
                  label="Any Color"
                  options={colors}
                  ariaLabel="Filter by color"
                />

                {/* occasion */}
                <SelectPill
                  icon={<Sparkles size={14} />}
                  value={occasion}
                  onChange={setOccasion}
                  label="Any Occasion"
                  options={occasions}
                  ariaLabel="Filter by occasion"
                />

                {/* price buckets */}
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/50">
                    ₹
                  </span>
                  <select
                    className="appearance-none pl-8 pr-8 py-2 rounded-full border border-black/10 bg-white focus:outline-none focus:ring-2 focus:ring-[#C19A6B]/30"
                    value={priceBucket}
                    onChange={(e) => setPriceBucket(e.target.value)}
                    aria-label="Filter by price"
                  >
                    <option value="">Any Price</option>
                    <option value="u1999">Under ₹1,999</option>
                    <option value="2to3999">₹2,000 – ₹3,999</option>
                    <option value="4to6999">₹4,000 – ₹6,999</option>
                    <option value="7p">₹7,000 & up</option>
                  </select>
                  <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black/50"
                  />
                </div>
              </div>

              {/* right cluster: segmented sort + clear */}
              <div className="flex items-center gap-2">
                <SegmentedSort sort={sort} setSort={setSort} />
                {anyActive && (
                  <button
                    onClick={() => {
                      setQ("");
                      setFabric("");
                      setColor("");
                      setOccasion("");
                      setPriceBucket("");
                      setTheme("");
                      setSort("new");
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-black/10 bg-white hover:bg-black/5 text-sm"
                    title="Clear all"
                  >
                    <X size={14} />
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* active chips */}
            {anyActive && (
              <div className="px-3 pb-3 md:px-4 flex flex-wrap items-center gap-2">
                <ActiveChip label={`“${q}”`} onClear={() => setQ("")} show={!!q} />
                <ActiveChip label={`Fabric: ${fabric}`} onClear={() => setFabric("")} show={!!fabric} />
                <ActiveChip label={`Color: ${color}`} onClear={() => setColor("")} show={!!color} />
                <ActiveChip label={`Occasion: ${occasion}`} onClear={() => setOccasion("")} show={!!occasion} />
                <ActiveChip label={priceLabel(priceBucket)} onClear={() => setPriceBucket("")} show={!!priceBucket} />
                <ActiveChip label={themeLabel(theme)} onClear={() => setTheme("")} show={!!theme} />
              </div>
            )}
          </div>
        </section>

        {/* EDITOR’S PICKS */}
        {editorsPicks.length > 0 && (
          <section className="mb-8">
            <div className="flex items-end justify-between mb-3">
              <h2 className="text-xl md:text-2xl font-semibold">Gold & Zari Picks</h2>
              <a
                href="#all"
                className="text-sm inline-flex items-center gap-1 hover:gap-2 transition-all"
              >
                View all <ArrowRight size={14} />
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
              {editorsPicks.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          </section>
        )}

        {/* ALL PRODUCTS */}
        <section id="all">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl md:text-2xl font-semibold">All Festive Sarees</h2>
            <div className="text-sm text-black/60">{products.length} items</div>
          </div>

          {products.length === 0 ? (
            <div className="grid place-items-center py-16 text-center rounded-2xl border border-black/10 bg-white">
              <div className="text-2xl font-semibold">No festive items match your filters</div>
              <p className="text-black/60 mt-1">Try clearing a few filters.</p>
              <button
                onClick={() => {
                  setQ("");
                  setFabric("");
                  setColor("");
                  setOccasion("");
                  setPriceBucket("");
                  setTheme("");
                  setSort("new");
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 border"
              >
                Reset Filters <ArrowRight size={14} />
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

      <Footer />
    </div>
  );
}

/* ---------- small UI pieces ---------- */
function SelectPill({ icon, value, onChange, label, options, ariaLabel }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/50">
        {icon}
      </span>
      <select
        className="appearance-none pl-9 pr-8 py-2 rounded-full border border-black/10 bg-white focus:outline-none focus:ring-2 focus:ring-[#C19A6B]/30"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
      >
        <option value="">{label}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black/50"
      />
    </div>
  );
}

function SegmentedSort({ sort, setSort }) {
  const items = [
    { key: "new", label: "Newest" },
    { key: "price_low", label: "Low → High" },
    { key: "price_high", label: "High → Low" },
  ];
  return (
    <div role="tablist" aria-label="Sort" className="inline-flex rounded-full border border-black/10 bg-white p-1">
      {items.map((opt) => {
        const active = sort === opt.key;
        return (
          <button
            key={opt.key}
            role="tab"
            aria-selected={active}
            onClick={() => setSort(opt.key)}
            className={`px-3 py-1.5 rounded-full text-sm transition ${
              active
                ? "bg-gradient-to-r from-amber-200 to-amber-300 text-black font-medium"
                : "hover:bg-black/5 text-black/70"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function ActiveChip({ label, onClear, show }) {
  if (!show) return null;
  return (
    <button
      onClick={onClear}
      className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1 text-xs"
    >
      {label}
      <X size={12} />
    </button>
  );
}

function priceLabel(bucket) {
  if (!bucket) return "";
  if (bucket === "u1999") return "Under ₹1,999";
  if (bucket === "2to3999") return "₹2,000 – ₹3,999";
  if (bucket === "4to6999") return "₹4,000 – ₹6,999";
  if (bucket === "7p") return "₹7,000 & up";
  return "";
}
function themeLabel(key) {
  if (!key) return "";
  return {
    red_gold: "Theme: Red & Gold",
    pastels: "Theme: Pastels",
    banarasi: "Theme: Banarasi",
    kanjivaram: "Theme: Kanjivaram",
  }[key];
}
