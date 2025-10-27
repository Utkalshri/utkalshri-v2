// src/pages/ProductPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Star,
  ChevronRight,
  ChevronLeft,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Share2,
  X,
  ZoomIn,
  Lock,
  Package,
  Plus,
  Minus,
} from "lucide-react";
import { Header, RegionBanner } from "./Homepage";
import ProductCard from "../components/ProductCard";

import { useRegion } from "../hooks/useRegion";
import { useCurrency } from "../hooks/useCurrency";
import { formatFromINR } from "../utils/money";
import { supabase } from "../lib/supabase";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";

// --- helpers
const safeArr = (x) => (Array.isArray(x) ? x : []);
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

function Stars({ value = 4.8, size = 16 }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <div className="inline-flex items-center -ml-0.5">
      {Array.from({ length: 5 }).map((_, i) => {
        const fill =
          i < full
            ? "currentColor"
            : i === full && half
            ? "currentColor"
            : "none";
        return (
          <Star
            key={i}
            size={size}
            className="text-amber-500"
            fill={fill}
            strokeWidth={1.5}
          />
        );
      })}
    </div>
  );
}
function TrustChip({ icon, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1 text-xs">
      {icon} {label}
    </span>
  );
}
function DetailsRow({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="divide-y first:pt-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-3 py-3 text-left hover:bg-black/[0.02] rounded-md"
      >
        <span className="font-medium">{title}</span>
        <ChevronRight
          size={18}
          className={`transition ${open ? "rotate-90" : ""}`}
        />
      </button>
      {open && (
        <div className="px-3 pb-4 pt-1 text-sm text-black/80">{children}</div>
      )}
    </div>
  );
}
function Lightbox({ images, index, onClose, onPrev, onNext }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, onPrev, onNext]);

  const src = images[index];
  if (!src) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
        aria-label="Close"
      >
        <X size={20} />
      </button>
      <button
        onClick={onPrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
        aria-label="Previous image"
      >
        <ChevronLeft size={22} />
      </button>
      <button
        onClick={onNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
        aria-label="Next image"
      >
        <ChevronRight size={22} />
      </button>
      <div className="h-full w-full grid place-items-center p-6 md:p-12">
        <img
          src={`${src}?w=2400&q=90&auto=format&fit=cover`}
          alt=""
          className="max-h-[90vh] max-w-[95vw] object-contain rounded-lg shadow-2xl"
        />
      </div>
    </div>
  );
}

/* ---------------- Supabase mappers ---------------- */
function mapProductRow(row) {
  const imgList = (row.product_images ?? [])
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((x) => x.url)
    .filter(Boolean);

  // put main image first (dedup)
  const images = Array.from(
    new Set([row.main_image_url, ...imgList].filter(Boolean))
  );

  const colors = (row.product_colors ?? [])
    .map((pc) => pc?.colors?.name)
    .filter(Boolean);

  const occasion = (row.product_occasions ?? [])
    .map((po) => po?.occasions?.name)
    .filter(Boolean);

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    fabric: row.fabric,
    priceINR: row.price_inr,
    mrpINR: row.mrp_inr,
    isNew: row.is_new,
    isLimited: row.is_limited,
    image: row.main_image_url,
    imageBase: row.main_image_url,
    images,
    colors,
    occasion,
    createdAt: row.created_at,
  };
}
// function mapCardRow(row) {
//   // minimal fields for ProductCard
//   const p = mapProductRow(row);
//   return p;
// }

export default function ProductPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { region } = useRegion();
  const { currency, rates } = useCurrency();
  const { addToCart, setBuyNowItem, wishlist, toggleWishlist, pendingWish } =
    useCart();

  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  // const [related, setRelated] = useState([]);
  // const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");

  // gallery state
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  // toast / wishlist / qty
  const [qty, setQty] = useState(1);
  // const [wish, setWish] = useState(false);
  const [toast, setToast] = useState("");

  // fetch product + related + reviews
  useEffect(() => {
    let canceled = false;
    async function run() {
      try {
        setLoading(true);
        setError("");

        const { data: row, error: e1 } = await supabase
          .from("products")
          .select(
            `
          id, name, slug, description, fabric, price_inr, mrp_inr,
          is_new, is_limited, main_image_url,
          product_images(url, sort_order),
          product_colors(colors(name, hex)),
          product_occasions(occasions(name))
        `
          )
          .eq("slug", slug) // ✅ use slug
          .eq("is_active", true)
          .single();

        if (e1) throw e1;
        if (!row) {
          if (!canceled) setProduct(null);
          return;
        }
        const p = mapProductRow(row);
        if (!canceled) setProduct(p);

        // ... keep reviews + related fetch
      } catch (err) {
        console.error(err);
        if (!canceled) setError("Failed to load product.");
      } finally {
        if (!canceled) setLoading(false);
      }
    }
    run();
    return () => {
      canceled = true;
    };
  }, [slug]);

  // title
  useEffect(() => {
    document.title = product
      ? `${product.name} – Sambalpuri Vastra`
      : "Product – Sambalpuri Vastra";
  }, [product]);

  // image list
  const images = useMemo(() => safeArr(product?.images), [product]);

  const handleWishlistClick = () => {
    if (!user) {
      navigate("/login?redirect=" + window.location.pathname);
      return;
    }
    if (!product) return;
    if (pendingWish[String(product.id)]) return; // guard against double-clicks
    toggleWishlist(product);
  };

  const handleAddToCart = () => {
    if (!product) return;

    const cleanPrice = Number(product.priceINR) || 0; // ✅ correct field
    const cleanMrp = Number(product.mrpINR) || 0; // ✅ optional if you need MRP too

    addToCart({
      id: product.id,
      name: product.name,
      price: cleanPrice,
      mrp: cleanMrp, // optional
      qty,
      image: product.image,
    });
  };

  const handleBuyNow = () => {
    const cleanPrice = Number(product.priceINR) || 0; // ✅ correct field
    const cleanQty = Number(qty) || 1;
    // const cleanMrp = Number(product.mrpINR) || 0;

    // addToCart({
    //   id: product.id,
    //   name: product.name,
    //   price: cleanPrice,
    //   mrp: cleanMrp, // optional
    //   qty,
    //   image: product.image,
    // });
    setBuyNowItem({
      ...product,
      price: cleanPrice,
      qty: cleanQty,
    });
    navigate("/checkout");
  };

  const share = async () => {
    try {
      const url = window.location.href;
      if (navigator.share && product)
        await navigator.share({ title: product.name, url });
      else {
        await navigator.clipboard.writeText(url);
        setToast("Link copied");
        setTimeout(() => setToast(""), 1200);
      }
    } catch (err) {
      console.log(err);
    }
  };

  // recently viewed
  // const [recent, setRecent] = useState([]);
  // useEffect(() => {
  //   try {
  //     if (product?.id) {
  //       const key = "recently_viewed_ids";
  //       const prev = JSON.parse(localStorage.getItem(key) || "[]");
  //       const next = [product.id, ...prev.filter((x) => x !== product.id)].slice(0, 12);
  //       localStorage.setItem(key, JSON.stringify(next));
  //       // for now just show related as recently (until you wire a list fetch)
  //       setRecent(related.slice(0, 4));
  //     }
  //   } catch (err) { console.log(err); }
  // }, [product?.id, related]);

  // pricing
  const baseINR = product ? Number(product.priceINR) || 0 : 0;
  const priceDisplay = formatFromINR(baseINR, currency, rates);
  const hasMrp = !!(
    product &&
    typeof product.mrpINR === "number" &&
    product.mrpINR > baseINR
  );
  const mrpDisplay = hasMrp
    ? formatFromINR(product.mrpINR, currency, rates)
    : null;
  const saveINR = hasMrp ? Math.max(0, product.mrpINR - baseINR) : 0;
  const saveDisplay =
    saveINR > 0 ? formatFromINR(saveINR, currency, rates) : null;

  // const inWishlist = wishlist.some((p) => p.id === product.id);
  // const inWishlist = product && wishlist.some((item) => item.id === product.id);
  const inWishlist =
    !!product &&
    wishlist.some((item) => String(item.id) === String(product.id));
  // const inCart = product && cart.some((item) => item.id === product.id);

  /* ---------------- RENDER ---------------- */
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Header />
      <RegionBanner />

      {/* Loading / error / not found */}
      {loading && (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <p className="text-black/70">Loading product…</p>
        </div>
      )}
      {!loading && error && (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <p className="text-rose-700">{error}</p>
        </div>
      )}
      {!loading && !error && !product && (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold">Product not found</h1>
          <p className="text-black/60 mt-2">
            The item you’re looking for doesn’t exist or has moved.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 mt-6 rounded-full px-4 py-2 border"
          >
            Go home <ChevronRight size={16} />
          </Link>
        </div>
      )}

      {!loading && !error && product && (
        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* breadcrumb */}
          <nav className="text-sm text-black/60 mb-3">
            <Link to="/" className="hover:underline">
              Home
            </Link>{" "}
            <span>/</span>{" "}
            <Link to="/collections/sarees" className="hover:underline">
              Sarees
            </Link>{" "}
            <span>/</span> <span className="text-black">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gallery */}
            <section className="lg:sticky lg:top-20 self-start">
              <div className="rounded-2xl border border-black/10 bg-white p-3">
                <div className="aspect-[4/5] relative rounded-xl overflow-hidden border border-black/10">
                  {images[active] && (
                    <img
                      src={`${images[active]}?w=1600&q=80&auto=format&fit=crop`}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                  {(product.isNew || product.isLimited) && (
                    <span className="absolute left-2 top-2 rounded-full bg-white/90 border border-black/10 px-2 py-0.5 text-[11px]">
                      {product.isLimited ? "Limited" : "New"}
                    </span>
                  )}
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActive((i) => clamp(i - 1, 0, images.length - 1))
                        }
                        disabled={active === 0}
                        aria-label="Previous image"
                        className={[
                          "absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full border transition",
                          active === 0
                            ? "bg-white/60 border-black/10 opacity-50 cursor-not-allowed"
                            : "bg-white/80 border-black/10 hover:bg-white hover:shadow active:scale-95",
                        ].join(" ")}
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActive((i) => clamp(i + 1, 0, images.length - 1))
                        }
                        disabled={active >= images.length - 1}
                        aria-label="Next image"
                        className={[
                          "absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full border transition",
                          active >= images.length - 1
                            ? "bg-white/60 border-black/10 opacity-50 cursor-not-allowed"
                            : "bg-white/80 border-black/10 hover:bg-white hover:shadow active:scale-95",
                        ].join(" ")}
                      >
                        <ChevronRight size={18} />
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setLightbox(true)}
                    className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/85 backdrop-blur border border-black/10 text-xs"
                    aria-label="Open full-screen image"
                  >
                    <ZoomIn size={14} /> Zoom
                  </button>
                </div>

                {/* thumbs */}
                <div className="mt-3 grid grid-cols-5 md:grid-cols-6 gap-2">
                  {images.map((src, i) => (
                    <button
                      key={src + i}
                      onClick={() => setActive(i)}
                      className={`aspect-square rounded-lg overflow-hidden border transition ${
                        active === i ? "border-amber-400" : "border-black/10"
                      }`}
                      aria-label={`Thumbnail ${i + 1}`}
                    >
                      <img
                        src={`${src}?w=300&q=80&auto=format&fit=crop`}
                        alt=""
                        className="w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Buy panel – premium */}
            <section className="rounded-3xl border border-amber-100/70 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 p-5 md:p-7 shadow-sm transition hover:shadow-md">
              {/* Title + Wishlist */}
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <div className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] bg-amber-50 border border-amber-200 text-amber-900">
                    <Sparkles size={12} /> Handloom Pick
                  </div>
                  <h1 className="mt-2 text-xl md:text-2xl font-semibold leading-tight tracking-tight">
                    {product.name}
                  </h1>
                </div>

                {/* Wishlist w/ immediate visual feedback */}
                <button
                  onClick={handleWishlistClick}
                  className={`group relative p-2 rounded-full border transition ${
                    inWishlist
                      ? "bg-rose-100 border-rose-300"
                      : "border-black/10 hover:bg-black/5"
                  } disabled:opacity-60`}
                  aria-label="Toggle wishlist"
                  title={
                    inWishlist ? "Remove from wishlist" : "Add to wishlist"
                  }
                  disabled={!product || !!pendingWish[String(product?.id)]}
                  aria-busy={!!pendingWish[String(product?.id)]}
                >
                  <Heart
                    size={18}
                    strokeWidth={1.75}
                    fill={inWishlist ? "currentColor" : "none"}
                    className={
                      inWishlist
                        ? "text-rose-600"
                        : "text-neutral-600 group-hover:text-black"
                    }
                  />
                  {/* subtle tooltip */}
                  <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black text-white text-[10px] px-2 py-1 opacity-0 group-hover:opacity-100 transition">
                    {inWishlist ? "Wishlisted" : "Add to wishlist"}
                  </span>
                </button>
              </div>

              {/* Rating + Stock */}
              <div className="mt-2 flex items-center gap-2 text-sm text-black/70">
                <Stars value={4.8} />
                <span>4.8</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />{" "}
                  In stock
                </span>
              </div>

              {/* Pricing block */}
              <div className="mt-4">
                <div className="inline-flex items-baseline gap-3 rounded-2xl ring-1 ring-black/10 bg-gradient-to-br from-white to-amber-50 px-4 py-3">
                  <div className="text-2xl font-semibold">{priceDisplay}</div>
                  {mrpDisplay && (
                    <div className="text-black/50 line-through">
                      {mrpDisplay}
                    </div>
                  )}
                  {saveDisplay && (
                    <div className="text-emerald-700 text-xs bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                      Save {saveDisplay}
                    </div>
                  )}
                </div>

                {/* micro-benefits row */}
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-black/70">
                  <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-2 py-0.5">
                    {region === "IN"
                      ? "No-cost EMI / COD available"
                      : "Duties & taxes at checkout"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-2 py-0.5">
                    Dispatched in 24–48h
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-2 py-0.5">
                    24×7 Support
                  </span>
                </div>
              </div>

              {/* Attributes */}
              <ul className="mt-4 text-sm text-black/80 space-y-1">
                {product.fabric && (
                  <li>
                    • Fabric: <b>{product.fabric}</b>
                  </li>
                )}
                {product.colors?.length ? (
                  <li>• Colors: {product.colors.join(", ")}</li>
                ) : null}
                {product.occasion?.length ? (
                  <li>• Occasion: {product.occasion.join(", ")}</li>
                ) : null}
                <li>• Craft: Sambalpuri Handloom (Ikat)</li>
                <li>• Origin: Odisha, India</li>
              </ul>

              {/* CTAs – mobile-perfect layout */}
              {/* CTAs – perfectly aligned desktop row */}
              <div
                className="
  mt-5
  grid gap-3
  md:grid-cols-[168px_minmax(0,1fr)_auto_auto]
  md:items-center
"
              >
                {/* Stepper — pixel-perfect centering */}
                <div className="w-full sm:w-[160px] rounded-full ring-1 ring-black/10 bg-white overflow-hidden shrink-0">
                  <div className="grid grid-cols-[48px_1fr_48px] h-12">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="grid place-items-center hover:bg-black/5 active:scale-[0.98] transition"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={16} strokeWidth={2.25} />
                    </button>

                    <input
                      type="number"
                      min={1}
                      inputMode="numeric"
                      value={qty}
                      onChange={(e) =>
                        setQty(Math.max(1, Number(e.target.value) || 1))
                      }
                      aria-label="Quantity"
                      className="
        w-full h-full text-center font-semibold bg-transparent outline-none
        [appearance:textfield] [-moz-appearance:textfield]
        [&::-webkit-outer-spin-button]:appearance-none
        [&::-webkit-inner-spin-button]:appearance-none
        focus-visible:ring-2 focus-visible:ring-[#C19A6B]/40
      "
                    />

                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      className="grid place-items-center hover:bg-black/5 active:scale-[0.98] transition"
                      aria-label="Increase quantity"
                    >
                      <Plus size={16} strokeWidth={2.25} />
                    </button>
                  </div>
                </div>

                {/* Add to cart (stretches) */}
                <button
                  onClick={handleAddToCart}
                  className="h-12 rounded-full font-medium text-black shadow-sm transition active:scale-[0.99] hover:shadow-md px-6 md:px-8 w-full min-w-0"
                  style={{
                    background: "linear-gradient(90deg,#E1C699,#C19A6B)",
                  }}
                >
                  Add to cart
                </button>

                {/* Buy now (intrinsic width) */}
                <button
                  onClick={handleBuyNow}
                  className="h-12 px-5 rounded-full border border-black/10 bg-white hover:shadow-sm active:scale-[0.99] transition shrink-0"
                >
                  Buy now
                </button>

                {/* Share (icon square) */}
                <button
                  onClick={share}
                  title="Share"
                  aria-label="Share"
                  className="h-12 w-12 grid place-items-center rounded-full border border-black/10 hover:shadow-sm active:scale-[0.99] transition shrink-0"
                  type="button"
                >
                  <Share2 size={18} />
                </button>
              </div>

              {/* Trust badges */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <TrustChip
                  icon={<Truck size={14} />}
                  label={
                    region === "IN"
                      ? "Fast delivery across India"
                      : "Express worldwide shipping"
                  }
                />
                <TrustChip
                  icon={<RotateCcw size={14} />}
                  label={
                    region === "IN"
                      ? "Easy 7-day returns"
                      : "Hassle-free returns"
                  }
                />
                <TrustChip
                  icon={<ShieldCheck size={14} />}
                  label="Secure payments"
                />
              </div>

              {/* Collapsibles */}
              <div className="mt-6 rounded-xl border border-black/10 divide-y overflow-hidden">
                <DetailsRow title="Details & Dimensions" defaultOpen>
                  <ul className="list-disc pl-5 space-y-1">
                    {product.fabric && <li>Fabric: {product.fabric}</li>}
                    <li>Length: ~5.5m saree + blouse piece (approx)</li>
                    <li>Weave: Handloom Ikat</li>
                    <li>Origin: Odisha, India</li>
                    {product.createdAt && (
                      <li>
                        Added:{" "}
                        {new Date(product.createdAt).toLocaleDateString()}
                      </li>
                    )}
                  </ul>
                </DetailsRow>
                <DetailsRow title="Care Guide">
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Dry clean recommended on first wash.</li>
                    <li>Hand-wash separately in cold water; do not bleach.</li>
                    <li>Line dry in shade; warm iron.</li>
                  </ul>
                </DetailsRow>
                <DetailsRow title="Shipping & Returns">
                  <div className="space-y-2">
                    {region === "IN" ? (
                      <>
                        <p>
                          Free shipping over ₹999. COD available. Easy 7-day
                          returns.
                        </p>
                        <p>Dispatched in 24–48 hours from Odisha.</p>
                      </>
                    ) : (
                      <>
                        <p>
                          Worldwide express via DHL. Duties & taxes calculated
                          at checkout.
                        </p>
                        <p>Hassle-free returns within 7 days of delivery.</p>
                      </>
                    )}
                  </div>
                </DetailsRow>
                <DetailsRow title="Payment & Security">
                  <div className="text-sm space-y-2">
                    <p>
                      UPI / Cards / Netbanking{" "}
                      {region !== "IN" ? " / PayPal / Stripe" : ""}
                    </p>
                    <p className="inline-flex items-center gap-1 text-black/70">
                      <Lock size={14} /> 256-bit SSL encryption
                    </p>
                  </div>
                </DetailsRow>
              </div>

              {/* Extra badges */}
              <div className="mt-5 text-xs text-black/60 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded border border-black/10 bg-white">
                  <Package size={12} /> Ready to ship
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded border border-black/10 bg-white">
                  <Sparkles size={12} /> Authentic handloom
                </span>
              </div>
            </section>
          </div>

          {/* Reviews */}
          {/* <section id="reviews" className="mt-10 rounded-2xl border border-black/10 bg-white p-4 md:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl md:text-2xl font-semibold">Customer Reviews</h2>
              <button className="px-3 py-1.5 rounded-full border border-black/10 text-sm">Write a review</button>
            </div>
            {reviews.length === 0 ? (
              <p className="mt-3 text-sm text-black/60">No reviews yet.</p>
            ) : (
              <div className="mt-3 grid md:grid-cols-3 gap-4">
                {reviews.slice(0, 6).map((r, i) => (
                  <div key={i} className="rounded-xl border border-black/10 p-3">
                    <div className="flex items-center gap-2">
                      <Stars value={r.rating} />
                      <span className="text-sm text-black/60">
                        {r.author_name}{r.location ? ` · ${r.location}` : ""}
                      </span>
                    </div>
                    {r.title && <div className="mt-1 font-medium">{r.title}</div>}
                    <p className="mt-1 text-sm text-black/80">{r.body}</p>
                  </div>
                ))}
              </div>
            )}
          </section> */}

          {/* Related */}
          {/* <section className="mt-10">
            <div className="flex items-end justify-between mb-3">
              <h2 className="text-xl md:text-2xl font-semibold">You may also like</h2>
              <Link to="/collections/sarees" className="text-sm inline-flex items-center gap-1 hover:gap-2 transition-all">
                Browse all <ChevronRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          </section> */}

          {/* Recently viewed (re-using related for now) */}
          {/* {recent.length > 0 && (
            <section className="mt-8">
              <div className="flex items-end justify-between mb-3">
                <h3 className="text-lg md:text-xl font-semibold">Recently viewed</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {recent.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}
              </div>
            </section>
          )} */}

          {/* mobile sticky bar */}
          <div className="fixed bottom-3 left-0 right-0 px-3 md:hidden z-40">
            <div className="mx-auto max-w-3xl rounded-full border border-black/10 bg-white shadow-md flex items-center gap-3 px-3 py-2">
              <div className="min-w-0">
                <div className="text-sm font-medium truncate">
                  {product.name}
                </div>
                <div className="text-xs text-black/70">
                  {priceDisplay}
                  {mrpDisplay ? `  ·  MRP ${mrpDisplay}` : ""}
                </div>
              </div>
              <button
                onClick={addToCart}
                className="ml-auto px-4 py-1.5 rounded-full text-sm font-medium text-black"
                style={{ background: "linear-gradient(90deg,#E1C699,#C19A6B)" }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {lightbox && (
        <Lightbox
          images={images}
          index={active}
          onClose={() => setLightbox(false)}
          onPrev={() => setActive((i) => clamp(i - 1, 0, images.length - 1))}
          onNext={() => setActive((i) => clamp(i + 1, 0, images.length - 1))}
        />
      )}

      {toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
          <div className="rounded-full bg-black text-white text-sm px-3 py-1.5 shadow">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
