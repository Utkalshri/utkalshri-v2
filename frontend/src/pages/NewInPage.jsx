// src/pages/NewInPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Sparkles,
  SlidersHorizontal,
  Search,
  X,
  Filter,
  ChevronDown,
} from "lucide-react";
import ProductCard from "../components/ProductCard";
import { Header, RegionBanner, Footer } from "./Homepage";
import { useCurrency } from "../hooks/useCurrency";
import { useRegion } from "../hooks/useRegion";
import { supabase } from "../lib/supabase";

// Parse ₹ strings like "₹3,899" safely into numbers
const inrToNumber = (v) => {
  if (v == null) return 0;
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v === "string") {
    const n = Number(v.replace(/[₹,\s]/g, ""));
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
};

export default function NewInPage() {
  const { currency, setCurrency } = useCurrency();
  const { region } = useRegion();

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [fabric, setFabric] = useState("");
  const [color, setColor] = useState("");
  const [sort, setSort] = useState("new"); // "new" | "price_low" | "price_high"

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);

      const { data, error } = await supabase
        .from("products")
        .select(`
          id, name, slug, description, fabric, price_inr, mrp_inr,
          is_new, is_limited, main_image_url, created_at,
          product_images(url, sort_order),
          product_colors(colors(name, hex)),
          product_occasions(occasions(name))
        `)
        .eq("is_active", true);

      if (error) {
        console.error("Error fetching products:", error.message);
        setAllProducts([]);
      } else {
        setAllProducts(data || []);
      }
      setLoading(false);
    }

    fetchProducts();
  }, []);

  const hero = {
    title: "New This Week",
    subtitle: "Fresh weaves, limited drops — updated every Friday",
    image: "/assets/banners/new-hero.jpg",
  };

  // Filter option lists
  const fabrics = useMemo(
    () => Array.from(new Set(allProducts.map((p) => p.fabric).filter(Boolean))),
    [allProducts]
  );

  // Build color options from product_colors → colors.name
  const colorOptions = useMemo(
    () =>
      Array.from(
        new Set(
          allProducts
            .flatMap((p) => (p.product_colors || []).map((pc) => pc?.colors?.name))
            .filter(Boolean)
        )
      ),
    [allProducts]
  );

  // Apply search, filters, and sorting
  const products = useMemo(() => {
    let list = [...allProducts];

    if (q.trim()) {
      const k = q.trim().toLowerCase();
      list = list.filter((p) => {
        const inName = p.name?.toLowerCase().includes(k);
        const inFabric = (p.fabric || "").toLowerCase().includes(k);
        const inColors = (p.product_colors || [])
          .map((pc) => pc?.colors?.name?.toLowerCase())
          .some((c) => c && c.includes(k));
        const inOccasion = (p.product_occasions || [])
          .map((po) => po?.occasions?.name?.toLowerCase())
          .some((o) => o && o.includes(k));
        return inName || inFabric || inColors || inOccasion;
      });
    }

    if (fabric) list = list.filter((p) => p.fabric === fabric);

    if (color) {
      list = list.filter((p) =>
        (p.product_colors || []).some((pc) => pc?.colors?.name === color)
      );
    }

    if (sort === "price_low") {
      list.sort(
        (a, b) => inrToNumber(a.price_inr) - inrToNumber(b.price_inr)
      );
    } else if (sort === "price_high") {
      list.sort(
        (a, b) => inrToNumber(b.price_inr) - inrToNumber(a.price_inr)
      );
    } else {
      // newest first
      list.sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
      );
    }

    return list;
  }, [allProducts, q, fabric, color, sort]);

  const anyActive = Boolean(q || fabric || color || sort !== "new");

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Header region={region} currency={currency} setCurrency={setCurrency} />
      <RegionBanner region={region} />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* HERO */}
        <section className="relative overflow-hidden rounded-3xl border border-amber-100/70 bg-white mb-8">
          <img
            src={hero.image}
            alt="New arrivals"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(80% 70% at 70% 30%, rgba(91,14,45,0.35) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0.6) 100%)",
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
              <Sparkles size={14} className="text-[#E1C699]" />
              New This Week
            </div>
            <h1 className="mt-3 text-3xl md:text-4xl font-semibold tracking-wide">
              {hero.title}
            </h1>
            <p className="text-white/90 mt-2 max-w-xl">{hero.subtitle}</p>
          </div>
        </section>

        {/* FILTER BAR */}
        <section
          id="filters"
          aria-label="Filter and sort new arrivals"
          className="mb-8 sticky top-[64px] z-30"
        >
          <div className="rounded-2xl border border-amber-100/70 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/70 shadow-sm">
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
                    placeholder="Search new arrivals…"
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
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/50">
                    <Filter size={14} />
                  </span>
                  <select
                    className="appearance-none pl-9 pr-8 py-2 rounded-full border border-black/10 bg-white focus:outline-none focus:ring-2 focus:ring-[#C19A6B]/30"
                    value={fabric}
                    onChange={(e) => setFabric(e.target.value)}
                    aria-label="Filter by fabric"
                  >
                    <option value="">Any Fabric</option>
                    {fabrics.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black/50"
                  />
                </div>

                {/* color */}
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/50">
                    <SlidersHorizontal size={14} />
                  </span>
                  <select
                    className="appearance-none pl-9 pr-8 py-2 rounded-full border border-black/10 bg-white focus:outline-none focus:ring-2 focus:ring-[#C19A6B]/30"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    aria-label="Filter by color"
                  >
                    <option value="">Any Color</option>
                    {colorOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black/50"
                  />
                </div>
              </div>

              {/* right cluster: segmented sort + reset */}
              <div className="flex items-center gap-2">
                <div
                  role="tablist"
                  aria-label="Sort"
                  className="inline-flex rounded-full border border-black/10 bg-white p-1"
                >
                  {[
                    { key: "new", label: "Newest" },
                    { key: "price_low", label: "Low → High" },
                    { key: "price_high", label: "High → Low" },
                  ].map((opt) => {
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

                {anyActive && (
                  <button
                    onClick={() => {
                      setQ("");
                      setFabric("");
                      setColor("");
                      setSort("new");
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-black/10 bg-white hover:bg-black/5 text-sm"
                    title="Clear all filters"
                  >
                    <X size={14} />
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* active filter chips row */}
            {anyActive && (
              <div className="px-3 pb-3 md:px-4 flex flex-wrap items-center gap-2">
                {q && (
                  <button
                    onClick={() => setQ("")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1 text-xs"
                  >
                    “{q}”
                    <X size={12} />
                  </button>
                )}
                {fabric && (
                  <button
                    onClick={() => setFabric("")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1 text-xs"
                  >
                    Fabric: {fabric}
                    <X size={12} />
                  </button>
                )}
                {color && (
                  <button
                    onClick={() => setColor("")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1 text-xs"
                  >
                    Color: {color}
                    <X size={12} />
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* ALL PRODUCTS */}
        <section id="all">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl md:text-2xl font-semibold">All New Arrivals</h2>
            <div className="text-sm text-black/60">{products.length} items</div>
          </div>

          {loading ? (
            <div className="py-12 text-center">Loading new arrivals…</div>
          ) : products.length === 0 ? (
            <div className="grid place-items-center py-16 text-center rounded-2xl border border-black/10 bg-white">
              <div className="text-2xl font-semibold">Nothing new matches your filters</div>
              <p className="text-black/60 mt-1">
                Clear filters or check back on Friday for fresh drops.
              </p>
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
