/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState, useId, useRef } from "react";
import {
  motion,
  useInView,
  animate,
  useMotionValue,
  useTransform,
} from "framer-motion";
import {
  FaCcVisa,
  FaCcMastercard,
  FaCcAmex,
  FaPaypal,
  FaStripe,
} from "react-icons/fa";
import { SiGooglepay } from "react-icons/si";
import { MdPayment } from "react-icons/md"; // placeholder for UPI
import { underLabel } from "../utils/priceBuckets";
import { useAuth } from "../hooks/useAuth";
import { Link, useLocation } from "react-router-dom";
import {
  ShoppingBag,
  Mail,
  Send,
  Phone,
  RotateCcw,
  Lock,
  CreditCard,
  Instagram,
  Youtube,
  Twitter,
  Heart,
  Smile,
  Users,
  ThumbsUp,
  CheckCircle2,
  BadgePercent,
  User2,
  Scissors as FabricIcon,
  Camera,
  Search,
  Globe,
  IndianRupee,
  DollarSign,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Star,
  ShieldCheck,
  MessageCircle,
  Crown,
  MapPin,
  X,
  Award,
  Palette,
  Scissors,
  Ruler,
  Package,
  Leaf,
  Quote,
  Truck,
  Sparkles,
  ArrowRight,
  User,
} from "lucide-react";
import StatsSandbox from "../components/StatsSandbox";
import { useCart } from "../hooks/useCart";
import { supabase } from "../lib/supabase";

/*************************
 * Helpers & Config
 *************************/
const SUPPORTED_CURRENCIES = [
  { code: "INR", symbol: "₹", label: "INR (₹)" },
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
];

// NOTE: Replace with live rates from your backend; these are demo rates.
const DEMO_RATES = { USD: 0.012, EUR: 0.011, GBP: 0.0096, INR: 1 };

function convertINR(valueINR, currency) {
  const rate = DEMO_RATES[currency] ?? 1;
  return valueINR * rate;
}

function format(value, currency) {
  try {
    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

function formatFromINR(valueINR, currency) {
  return format(convertINR(valueINR, currency), currency);
}

const usePersistentCurrency = (initialRegion) => {
  const [currency, setCurrency] = useState(() => {
    const saved =
      typeof window !== "undefined" ? localStorage.getItem("currency") : null;
    if (saved && SUPPORTED_CURRENCIES.find((c) => c.code === saved))
      return saved;
    return initialRegion === "IN" ? "INR" : "USD";
  });

  useEffect(() => {
    try {
      localStorage.setItem("currency", currency);
    } catch {
      console.log();
    }
  }, [currency]);

  return [currency, setCurrency];
};

/* ************************
 * SEO helper (no external deps)
 *************************/
function Seo({ title, description, jsonLd, canonical }) {
  useEffect(() => {
    if (title) document.title = title;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", "description");
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", description);
    }

    if (canonical) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "canonical");
        document.head.appendChild(link);
      }
      link.setAttribute("href", canonical);
    }

    if (jsonLd) {
      let script = document.getElementById("seo-jsonld");
      if (!script) {
        script = document.createElement("script");
        script.type = "application/ld+json";
        script.id = "seo-jsonld";
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    }
  }, [title, description, canonical, jsonLd]);

  return null;
}

/*************************
 * Demo Data (swap with APIs)
 *************************/
const categories = [
  { title: "Cotton", imageBase: "/assets/categories/saree7.jpeg" },
  { title: "Silk", imageBase: "/assets/categories/saree8.jpeg" },
  {
    title: "Kanjivaram",
    imageBase: "https://images.unsplash.com/photo-1583394838336-acd977736f90",
  },
  {
    title: "Banarasi",
    imageBase: "https://images.unsplash.com/photo-1490492310146-12a83c122a26",
  },
  {
    title: "Tussar",
    imageBase: "https://images.unsplash.com/photo-1520974722076-983f5f1fa8d8",
  },
  {
    title: "Organza",
    imageBase: "https://images.unsplash.com/photo-1520975591558-8bdf1648a665",
  },
];

const featuredCollections = [
  {
    title: "Festive Specials",
    desc: "Rich weaves & celebratory hues",
    imageBase: "https://images.unsplash.com/photo-1600728616305-2e08f1301a2b",
    href: "/collections/festive",
  },
  {
    title: "Everyday Elegance",
    desc: "Lightweight cottons for daily wear",
    imageBase: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f",
    href: "/collections/everyday",
  },
  {
    title: "Royal Collection",
    desc: "Handpicked heritage pieces",
    imageBase: "https://images.unsplash.com/photo-1602416013833-1685b03209f2",
    href: "/collections/royal",
  },
];

const reviews = [
  {
    name: "Ananya, Mumbai",
    rating: 5,
    text: "Beautiful weave and perfect drape. Delivery was super quick!",
    imageBase: "https://images.unsplash.com/photo-1504270997636-07ddfbd48945",
  },
  {
    name: "Sophia, London",
    rating: 5,
    text: "Authentic craft—received in a week via DHL. Love it!",
    imageBase: "https://images.unsplash.com/photo-1502325966718-85a90488dc29",
  },
  {
    name: "Priya, Bengaluru",
    rating: 4,
    text: "Great quality cotton, exactly as described.",
    imageBase: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246",
  },
];

const TESTIMONIALS = [
  {
    name: "Ananya Sharma",
    role: "Handloom Enthusiast",
    rating: 5,
    text: "Exquisite craftsmanship. Each weave feels personal—like wearing a story.",
    avatar: "/images/testimonial1.jpg",
  },
  {
    name: "Rahul Mehta",
    role: "Artisan Supporter",
    rating: 5,
    text: "Beautiful sarees and a beautiful mission. Shipping and service were flawless.",
    avatar: "/images/testimonial2.jpg",
  },
  {
    name: "Sofia Khan",
    role: "Global Customer (UK)",
    rating: 4,
    text: "Rich textures, authentic feel. International delivery was quick and safe.",
    avatar: "/images/testimonial3.jpg",
  },
  {
    name: "Priya N.",
    role: "Return Customer",
    rating: 5,
    text: "Second purchase—colors are vibrant and the drape is perfect for festive wear.",
    avatar: "/images/testimonial4.jpg",
  },
];

const sampleProducts = [
  {
    id: 1,
    name: "Sambalpuri Cotton Saree",
    priceINR: 2099,
    imageBase: categories[0].imageBase,
  },
  {
    id: 2,
    name: "Banarasi Silk Saree",
    priceINR: 3899,
    imageBase: categories[3].imageBase,
  },
  {
    id: 3,
    name: "Tussar Handloom Saree",
    priceINR: 3299,
    imageBase: categories[4].imageBase,
  },
  {
    id: 4,
    name: "Organza Saree",
    priceINR: 1699,
    imageBase: categories[5].imageBase,
  },
];

/*************************
 * Image helpers (responsive srcset)
 *************************/
function imgVariant(base, w) {
  return `${base}?q=80&w=${w}&auto=format&fit=crop`;
}

/*************************
 * Components
 *************************/

/** Premium Header — refined typography, glass blur, gold accent, mega menu, search overlay */
export function Header({
  region,
  currency,
  setCurrency,
  wishlistCount = 0,
  supportedCurrencies = [
    { code: "INR", label: "INR (₹)" },
    { code: "USD", label: "USD ($)" },
    { code: "EUR", label: "EUR (€)" },
    { code: "GBP", label: "GBP (£)" },
  ],
}) {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchId = useId();
  const { cartCount, setIsOpen } = useCart();
  const { user } = useAuth();
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll(); // initialize
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // const nav = [
  //   { label: "New In", to: "/collections/new" },
  //   // sarees handled as mega menu
  //   { label: "Festive", to: "/collections/festive" },
  //   // { label: "Under ₹1999", to: "/collections/under" },
  //    { label: underLabel(currency), to: "/collections/under" },
  //   { label: "Journal", to: "/about" },
  // ];

  const [userMenuOpen, setUserMenuOpen] = useState(false);
const userMenuRef = useRef(null);

useEffect(() => {
  const onClickOutside = (e) => {
    if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
      setUserMenuOpen(false);
    }
  };
  const onEsc = (e) => {
    if (e.key === "Escape") setUserMenuOpen(false);
  };
  document.addEventListener("click", onClickOutside);
  document.addEventListener("keydown", onEsc);
  return () => {
    document.removeEventListener("click", onClickOutside);
    document.removeEventListener("keydown", onEsc);
  };
}, []);


  const nav = React.useMemo(
    () => [
      { label: "New In", to: "/collections/new" },
      { label: "Festive", to: "/collections/festive" },
      { label: underLabel(currency), to: "/collections/under" },
      { label: "Our Story", to: "/about" },
    ],
    [currency]
  );

  const sareeSub = [
    { label: "Cotton", to: "/collections/sarees/cotton" },
    { label: "Silk", to: "/collections/sarees/silk" },
    { label: "Kanjivaram", to: "/collections/sarees/kanjivaram" },
    { label: "Banarasi", to: "/collections/sarees/banarasi" },
    { label: "Tussar", to: "/collections/sarees/tussar" },
    { label: "Organza", to: "/collections/sarees/organza" },
  ];

  const isActive = (to) =>
    pathname === to || (to !== "/" && pathname.startsWith(to));

  return (
    <header
      className={[
        "sticky top-0 z-50 border-b",
        scrolled
          ? "bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/70"
          : "bg-transparent",
        "transition-colors",
      ].join(" ")}
    >
      {/* Announcement / region bar */}
      <div className="bg-gradient-to-r from-amber-100 via-amber-50 to-white text-[13px] leading-5">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-black/80">
            <ShieldCheck size={14} className="text-amber-600" />
            {region === "IN"
              ? "Free Shipping & COD in India • Easy 7-day Returns"
              : "Worldwide Shipping • Easy Returns • Secure Global Payments"}
          </div>
          <div className="hidden sm:flex items-center gap-3 text-black/60">
            <MapPin size={14} />
            <span>
              {region === "IN" ? "Shopping in India" : "Shopping Worldwide"}
            </span>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 md:py-3 flex items-center gap-3">
        {/* Mobile menu */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
        >
          <span className="block w-5 h-0.5 bg-black mb-1" />
          <span className="block w-5 h-0.5 bg-black mb-1" />
          <span className="block w-5 h-0.5 bg-black" />
        </button>

        {/* Logo lockup */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 group"
          aria-label="Sambalpuri Vastra — Home"
        >
          <span className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-600 shadow-inner" />
          <span className="text-xl md:text-2xl font-semibold tracking-wide leading-none">
            Sambalpuri{" "}
            <span className="text-yellow-600 group-hover:text-yellow-700 transition-colors">
              Vastra
            </span>
          </span>
        </Link>

        {/* Desktop nav with mega */}
        <nav className="hidden md:flex ml-8 items-center gap-6 text-[0.96rem]">
          <div className="relative group">
            <Link
              to="/collections/sarees"
              className={[
                "inline-flex items-center gap-1.5 px-1 py-1 rounded transition-colors",
                isActive("/collections/sarees")
                  ? "text-black"
                  : "text-black/70 hover:text-black",
              ].join(" ")}
            >
              Sarees <ChevronDown size={14} className="opacity-70" />
            </Link>
            {/* Mega menu */}
            <div
              className="pointer-events-none group-hover:pointer-events-auto group-focus-within:pointer-events-auto
             opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0
             transition-all duration-200 absolute left-0 top-full"
            >
              <div
                className="relative mt-2 w-[760px] rounded-3xl border border-amber-100/70 ring-1 ring-black/5
               shadow-2xl bg-white/95 backdrop-blur-xl p-6 grid grid-cols-4 gap-6
               before:absolute before:inset-x-0 before:top-0 before:h-0.5"
                role="menu"
                aria-labelledby="nav-sarees-trigger"
              >
                {/* Column 1 — By Fabric */}
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-black/50 mb-2">
                    By Fabric
                  </div>
                  <div className="grid gap-2 text-sm">
                    {[
                      { label: "Cotton", to: "/collections/sarees/cotton" },
                      { label: "Silk", to: "/collections/sarees/silk" },
                      { label: "Tussar", to: "/collections/sarees/tussar" },
                      { label: "Organza", to: "/collections/sarees/organza" },
                    ].map((s) => (
                      <Link
                        key={s.to}
                        to={s.to}
                        className="text-black/80 hover:text-black hover:underline underline-offset-4"
                        role="menuitem"
                      >
                        {s.label}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Column 2 — Heritage Weaves */}
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-black/50 mb-2">
                    Heritage Weaves
                  </div>
                  <div className="grid gap-2 text-sm">
                    {[
                      {
                        label: "Kanjivaram",
                        to: "/collections/sarees/kanjivaram",
                      },
                      { label: "Banarasi", to: "/collections/sarees/banarasi" },
                      { label: "Paithani", to: "/collections/sarees/paithani" },
                      { label: "Ajrakh", to: "/collections/sarees/ajrakh" },
                    ].map((s) => (
                      <Link
                        key={s.to}
                        to={s.to}
                        className="text-black/80 hover:text-black hover:underline underline-offset-4"
                        role="menuitem"
                      >
                        {s.label}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Column 3 — Quick Filters */}
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-black/50 mb-2">
                    Quick Filters
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      {
                        label: "Under ₹1,999",
                        to: "/collections/sarees?price_max=1999",
                      },
                      {
                        label: "Wedding",
                        to: "/collections/sarees?occasion=wedding",
                      },
                      {
                        label: "Everyday",
                        to: "/collections/sarees?occasion=everyday",
                      },
                      { label: "Red", to: "/collections/sarees?color=red" },
                      { label: "Black", to: "/collections/sarees?color=black" },
                    ].map((chip) => (
                      <Link
                        key={chip.label}
                        to={chip.to}
                        className="px-3 py-1.5 rounded-full border border-black/10 text-[12px] text-black/80
                       hover:border-black/40 hover:bg-black/5"
                        role="menuitem"
                      >
                        {chip.label}
                      </Link>
                    ))}
                  </div>

                  {/* Bottom CTA */}
                  <div className="mt-4 pt-3 border-t">
                    <Link
                      to="/collections/sarees/new"
                      className="inline-flex items-center gap-2 text-sm font-medium text-black"
                      role="menuitem"
                    >
                      New arrivals in Sarees
                      <span className="inline-block h-[2px] w-6 bg-gradient-to-r from-yellow-600 to-amber-400 rounded" />
                    </Link>
                  </div>
                </div>

                {/* Column 4 — Featured card */}
                <Link
                  to="/collections/sarees/festive"
                  className="relative rounded-2xl overflow-hidden border group/card"
                  role="menuitem"
                >
                  <img
                    src="https://images.unsplash.com/photo-1600728616305-2e08f1301a2b?q=80&w=800&auto=format&fit=crop"
                    alt="Festive sarees highlight"
                    className="w-full h-44 object-cover transition-transform duration-200 group-hover/card:scale-[1.03]"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 p-3 text-white">
                    <div className="text-[12px] uppercase tracking-wide text-white/80">
                      Editor’s Pick
                    </div>
                    <div className="text-sm font-semibold">
                      Festive Collection
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={[
                "relative px-1 py-1 rounded transition-colors",
                "hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30",
                isActive(item.to) ? "text-black" : "text-black/70",
              ].join(" ")}
            >
              {item.label}
              {/* animated underline */}
              <span
                className={[
                  "absolute left-0 -bottom-0.5 h-[2px] w-0 bg-gradient-to-r from-yellow-600 to-amber-400 rounded",
                  isActive(item.to) ? "w-full" : "group-hover:w-full",
                ].join(" ")}
              />
            </Link>
          ))}
        </nav>

        {/* Right cluster */}
        <div className="ml-auto flex items-center gap-1.5 md:gap-3">
          {/* Search trigger */}
          <button
            onClick={() => setSearchOpen(true)}
            className="p-2 rounded-full hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30"
            aria-label="Open search"
          >
            <Search size={18} />
          </button>

          {/* Currency */}
          <div className="relative hidden sm:block">
            <Globe
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 opacity-70"
              aria-hidden="true"
            />
            <select
              aria-label="Currency"
              className="appearance-none pl-8 pr-8 py-1.5 rounded-full border border-black/10 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-black/30"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              {supportedCurrencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-70"
            />
          </div>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative p-2 rounded-full hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30"
          >
            <Heart size={18} />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 text-[10px] leading-none font-semibold bg-amber-400 text-black rounded-full px-1.5 py-0.5">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <button
            onClick={() => setIsOpen(true)} // ✅ opens the cart drawer
            aria-label="Cart"
            className="relative p-2 rounded-full hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30"
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 text-[10px] leading-none font-semibold bg-black text-white rounded-full px-1.5 py-0.5">
                {cartCount}
              </span>
            )}
          </button>

{/* User Dropdown (works on mobile + desktop) */}
<div className="relative" ref={userMenuRef}>
  <button
    aria-label="User menu"
    aria-haspopup="menu"
    aria-expanded={userMenuOpen}
    onClick={() => setUserMenuOpen((o) => !o)}
    className="p-2 rounded-full hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30"
  >
    <User size={18} />
  </button>

  {/* Menu */}
  <div
    role="menu"
    className={`absolute right-0 mt-2 w-44 bg-white shadow-lg rounded-lg border border-black/10 z-50
      origin-top-right transform transition
      ${userMenuOpen ? "opacity-100 scale-100 visible" : "opacity-0 scale-95 invisible"}`}
  >
    {!user ? (
      <>
        <Link
          to="/login"
          role="menuitem"
          onClick={() => setUserMenuOpen(false)}
          className="block px-4 py-2 text-sm text-gray-700 hover:bg-black/5"
        >
          Login
        </Link>
        <Link
          to="/signup"
          role="menuitem"
          onClick={() => setUserMenuOpen(false)}
          className="block px-4 py-2 text-sm text-gray-700 hover:bg-black/5"
        >
          Sign Up
        </Link>
      </>
    ) : (
      <>
        <Link
          to="/account"
          role="menuitem"
          onClick={() => setUserMenuOpen(false)}
          className="block px-4 py-2 text-sm text-gray-700 hover:bg-black/5"
        >
          My Account
        </Link>
        {/* make sure this path matches your Orders route ("/account/orders" or "/orders") */}
        <Link
          to="/orders"
          role="menuitem"
          onClick={() => setUserMenuOpen(false)}
          className="block px-4 py-2 text-sm text-gray-700 hover:bg-black/5"
        >
          My Orders
        </Link>
        <button
          role="menuitem"
          onClick={async () => {
            setUserMenuOpen(false);
            await supabase.auth.signOut();
          }}
          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-black/5"
        >
          Logout
        </button>
      </>
    )}
  </div>
</div>

        </div>
      </div>

      {/* Mobile drawer */}
      <div
        id="mobile-nav"
        role="navigation"
        className={[
          "md:hidden border-t bg-white overflow-hidden transition-[max-height] duration-300",
          mobileOpen ? "max-h-[540px]" : "max-h-0",
          "motion-reduce:transition-none",
        ].join(" ")}
      >
        <div className="px-4 py-3 space-y-3 text-[0.95rem]">
          {/* Collapsible Sarees group */}
          <details className="group [&_summary]:list-none">
            <summary className="flex items-center justify-between px-1 py-1 rounded hover:bg-black/5">
              <span className="font-medium">Sarees</span>
              <ChevronDown
                className="group-open:rotate-180 transition"
                size={16}
              />
            </summary>
            <div className="mt-2 pl-2 space-y-1">
              {sareeSub.map((s) => (
                <Link
                  key={s.to}
                  to={s.to}
                  onClick={() => setMobileOpen(false)}
                  className="block px-2 py-1 rounded hover:bg-black/5 text-black/80"
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </details>

          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setMobileOpen(false)}
              className={[
                "block px-1 py-1 rounded hover:bg-black/5",
                isActive(n.to) ? "font-medium text-black" : "text-black/80",
              ].join(" ")}
            >
              {n.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Search overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${searchId}-label`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="max-w-2xl w-full mx-auto mt-12 bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b">
              <Search size={18} className="opacity-70" />
              <label
                id={`${searchId}-label`}
                htmlFor={searchId}
                className="sr-only"
              >
                Search products
              </label>
              <input
                id={searchId}
                placeholder="Search sarees, fabrics, colors…"
                className="flex-1 py-2 outline-none text-[1rem]"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const q = e.currentTarget.value.trim();
                    if (q) {
                      setSearchOpen(false);
                      window.location.href = `/search?q=${encodeURIComponent(
                        q
                      )}`;
                    }
                  }
                }}
              />
              <button
                className="p-2 rounded hover:bg-black/5"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            {/* Suggestion area (static placeholders; wire to API later) */}
            <div className="px-4 py-3 text-sm text-black/70 grid gap-2">
              <div className="font-medium text-black">Popular searches</div>
              <div className="flex flex-wrap gap-2">
                {[
                  "Kanjivaram",
                  "Banarasi red",
                  "Cotton daily wear",
                  "Tussar black",
                ].map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setSearchOpen(false);
                      window.location.href = `/search?q=${encodeURIComponent(
                        t
                      )}`;
                    }}
                    className="px-3 py-1.5 rounded-full border hover:border-black/40 hover:bg-black/5"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex-1" />
        </div>
      )}
    </header>
  );
}

export function RegionBanner({ region = "IN", className = "" }) {
  const [visible, setVisible] = useState(true);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);

  const IN_MSGS = [
    {
      icon: <Truck size={16} aria-hidden="true" />,
      text: (
        <>
          Free <b>Shipping</b> & <b>COD</b> in India
        </>
      ),
      to: "/policies/shipping",
      cta: "Details",
    },
    {
      icon: <RotateCcw size={16} aria-hidden="true" />,
      text: (
        <>
          Easy <b>7-day Returns</b>
        </>
      ),
      to: "/policies/returns",
      cta: "How it works",
    },
    {
      icon: <ShieldCheck size={16} aria-hidden="true" />,
      text: <>Secure Payments • UPI • Cards</>,
      to: "/policies/payments",
      cta: "Learn more",
    },
  ];

  const GLOBAL_MSGS = [
    {
      icon: <Globe size={16} aria-hidden="true" />,
      text: (
        <>
          Worldwide Shipping in <b>3–5 business days</b>
        </>
      ),
      to: "/policies/shipping",
      cta: "Rates",
    },
    {
      icon: <RotateCcw size={16} aria-hidden="true" />,
      text: (
        <>
          Hassle-free <b>Returns</b>
        </>
      ),
      to: "/policies/returns",
      cta: "Policy",
    },
    {
      icon: <ShieldCheck size={16} aria-hidden="true" />,
      text: (
        <>
          Secure Global Payments • <b>Stripe / PayPal</b>
        </>
      ),
      to: "/policies/payments",
      cta: "Methods",
    },
  ];

  const items = region === "IN" ? IN_MSGS : GLOBAL_MSGS;

  // rotate every 5s, pause on hover/focus, respect reduced-motion
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (paused || prefersReduced) return;
    timerRef.current = setInterval(() => {
      setIdx((i) => (i + 1) % items.length);
    }, 5000);
    return () => clearInterval(timerRef.current);
  }, [paused, items.length]);

  if (!visible) return null;

  return (
    <div
      className="relative"
      style={{
        background:
          region === "IN"
            ? "linear-gradient(to right, #5B0E2D, #70123A)"
            : "linear-gradient(to right, #3E0D23, #5B0E2D)",
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-1.5 flex items-center justify-center gap-2">
        <div
          className="flex items-center gap-2 text-[13px] leading-5"
          style={{ color: "#FDF8F3" }}
          role="status"
          aria-live="polite"
        >
          <span style={{ color: "#ecab5bff" }}>{items[idx].icon}</span>
          <span className="whitespace-pre-wrap">{items[idx].text}</span>
          <Link
            to={items[idx].to}
            className="ml-2 underline underline-offset-4"
            style={{ color: "#ecab5bff" }}
          >
            {items[idx].cta}
          </Link>
        </div>
        <button
          type="button"
          className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 p-1.5 rounded hover:bg-[#70123A]"
          aria-label="Dismiss announcement"
          onClick={() => setVisible(false)}
          style={{ color: "#FDF8F3" }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

function Hero({ region }) {
  const heroBase = "https://images.unsplash.com/photo-1542060748-10c28b62716c";

  return (
    <section className="relative overflow-hidden pt-16 md:pt-0" aria-labelledby="hero-title">
      {/* Background image */}
      <img
        src={imgVariant(heroBase, 1600)}
        srcSet={`${imgVariant(heroBase, 800)} 800w, ${imgVariant(
          heroBase,
          1200
        )} 1200w, ${imgVariant(heroBase, 1600)} 1600w`}
        sizes="(max-width: 768px) 100vw, 100vw"
        alt="Sambalpuri handloom with model"
        className="w-full h-[66vh] md:h-[82vh] object-cover"
        loading="eager"
        decoding="async"
        fetchpriority="high"
      />

      {/* Color wash + vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 80% at 70% 30%, rgba(91,14,45,0.35) 0%, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0.55) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Gold hairline accent at bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[2px]"
        style={{ background: "linear-gradient(90deg,#C19A6B,#E1C699,#C19A6B)" }}
        aria-hidden="true"
      />

      {/* Content */}
      <div className="absolute inset-0">
        <div className="max-w-7xl mx-auto h-full px-4 flex items-end md:items-center pb-10 md:pb-0">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-white max-w-2xl motion-reduce:transition-none"
          >
            {/* Small badge */}
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-medium bg-white/10 backdrop-blur border border-white/20">
              <Sparkles
                size={14}
                className="text-[#C19A6B]"
                aria-hidden="true"
              />
              Authentic Handloom • Odisha
            </div>

            {/* Title */}
            <h1
              id="hero-title"
              className="mt-3 text-3xl leading-tight md:text-[44px] md:leading-[1.1] font-semibold tracking-wide"
            >
              Handwoven <span className="font-bold">Sambalpuri Sarees</span>
              <span className="block text-white/90">
                Crafted in India,{" "}
                <span className="text-[#EAD3B5]">Loved Worldwide</span>
              </span>
            </h1>

            {/* Supporting copy */}
            <p className="mt-3 md:mt-4 text-white/90 md:text-lg max-w-xl">
              Authentic weaves, modern elegance.{" "}
              {region === "IN"
                ? "Free COD & 7-day returns in India."
                : "Ships globally with hassle-free returns."}
            </p>

            {/* Trust chips */}
            <div className="mt-4 flex flex-wrap gap-2 text-[12.5px]">
              <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 bg-white/10 border border-white/15">
                <Truck size={14} aria-hidden="true" />{" "}
                {region === "IN"
                  ? "Fast delivery across India"
                  : "Express worldwide delivery"}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 bg-white/10 border border-white/15">
                <ShieldCheck size={14} aria-hidden="true" /> Secure Payments
              </span>
              <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 bg-white/10 border border-white/15">
                <Star size={14} aria-hidden="true" /> 4.8/5 (2k+ reviews)
              </span>
            </div>

            {/* CTAs */}
            <div className="mt-6 flex flex-wrap gap-3">
              {/* Primary (India or Global) */}
              <Link
                to={region === "IN" ? "/in" : "/global"}
                className="px-5 py-2.5 rounded-full font-medium inline-flex items-center gap-2
                           text-black"
                style={{
                  background: "linear-gradient(90deg, #E1C699, #C19A6B)",
                }}
              >
                {region === "IN" ? "Shop in India" : "Shop Worldwide"}{" "}
                <ChevronRight size={16} />
              </Link>

              {/* Secondary */}
              <Link
                to="/collections/sarees"
                className="px-5 py-2.5 rounded-full font-medium inline-flex items-center gap-2
                           bg-white/10 border border-white/25 text-white hover:bg-white/15
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                Browse Sarees <ChevronRight size={16} />
              </Link>
            </div>

            {/* Subtext line (free shipping threshold / promise) */}
            <div className="mt-4 text-[13px] text-white/80">
              {region === "IN"
                ? "Free shipping on orders over ₹999 • COD available"
                : "Duties & taxes calculated at checkout • Easy returns"}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const EASE = [0.22, 1, 0.96, 1]; // smooth, premium ease
function InfoStrip() {
  const items = [
    {
      icon: ShieldCheck,
      title: "Authentic Craft",
      desc: "Direct from Sambalpuri artisans",
      to: "/artisans",
      accent: "from-[#C19A6B] to-[#E1C699]",
    },
    {
      icon: MessageCircle,
      title: "WhatsApp Support",
      desc: "Real humans. Fast answers.",
      to: "/contact",
      accent: "from-[#E1C699] to-[#C19A6B]",
    },
    {
      icon: IndianRupee,
      title: "COD in India",
      desc: "Pay on delivery, easy returns",
      to: "/policies/payments",
      accent: "from-[#C19A6B] to-[#E1C699]",
    },
    {
      icon: DollarSign,
      title: "Global Payments",
      desc: "Stripe / PayPal checkout",
      to: "/policies/payments",
      accent: "from-[#E1C699] to-[#C19A6B]",
    },
  ];

  return (
    <section aria-label="Why shop with us" className="relative">
      <div
        className="absolute inset-x-0 top-0 h-[2px]"
        style={{ background: "linear-gradient(90deg,#C19A6B,#E1C699,#C19A6B)" }}
      />
      <div className="max-w-7xl mx-auto px-4 py-10">
        {/* Mobile: horizontal snap; Desktop: grid */}
        <div className="md:hidden -mx-4 px-4 overflow-x-auto snap-x snap-mandatory flex gap-3 pb-2">
          {items.map((it, i) => (
            <Card key={it.title} item={it} idx={i} mobile />
          ))}
        </div>
        <div className="hidden md:grid grid-cols-4 gap-4">
          {items.map((it, i) => (
            <Card key={it.title} item={it} idx={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Card({ item, idx, mobile = false }) {
  const Icon = item.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -50px 0px" }}
      transition={{ duration: 0.5, ease: EASE, delay: idx * 0.04 }}
      className={[
        "group relative rounded-2xl p-[1px] bg-gradient-to-br",
        item.accent,
        "shadow-[inset_0_0_0_1px_rgba(0,0,0,0.04)]",
        mobile ? "min-w-[78%] snap-center" : "",
      ].join(" ")}
      style={{ willChange: "transform, opacity" }}
    >
      <motion.div
        className="rounded-2xl bg-white backdrop-blur-xl p-5 h-full border border-black/5"
        whileHover={{ y: -4 }}
        transition={{ duration: 0.35, ease: EASE }}
      >
        {/* Icon medallion */}
        <div
          className="inline-grid place-items-center w-12 h-12 rounded-full bg-[#5B0E2D]/10 ring-1 ring-[#C19A6B]/40 shadow-inner mb-3"
          aria-hidden="true"
        >
          <Icon size={18} className="text-[#5B0E2D]" />
        </div>

        {/* Text */}
        <div className="text-[1.05rem] font-semibold tracking-wide">
          {item.title}
        </div>
        <div className="text-[13.5px] text-black/65 mt-1 leading-relaxed">
          {item.desc}
        </div>

        {/* Micro-CTA with properly aligned arrow */}
        <Link
          to={item.to}
          className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-[#5B0E2D] hover:text-[#3E0D23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B0E2D]/30 rounded px-1 py-0.5"
          aria-label={`${item.title} — learn more`}
        >
          <span className="leading-[1.1]">Learn more</span>
          <motion.span
            className="inline-flex items-center justify-center align-middle"
            initial={{ x: 0, opacity: 0.85 }}
            whileHover={{ x: 3, opacity: 1 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <ArrowRight size={14} className="relative top-[0.5px]" />
          </motion.span>
        </Link>
      </motion.div>

      {/* Reduce motion support */}
      <style>
        {`
        @media (prefers-reduced-motion: reduce) {
          .group > div { transition: none !important; transform: none !important; }
        }`}
      </style>
    </motion.div>
  );
}

function Categories() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex items-end justify-between mb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-black/50">
            <Sparkles size={14} className="text-[#C19A6B]" />
            Curated picks
          </div>
          <h2 className="text-2xl md:text-3xl font-semibold mt-1">
            Top Categories
          </h2>
        </div>
        <Link
          to="/collections"
          className="text-sm inline-flex items-center gap-1.5 text-[#5B0E2D] hover:text-[#3E0D23] underline underline-offset-4"
        >
          View all <ArrowRight size={14} className="relative top-[0.5px]" />
        </Link>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {categories.map((cat, i) => (
          <CategoryCard key={cat.title} cat={cat} idx={i} />
        ))}
      </div>
    </section>
  );
}

/** Accent palette per tile (keeps the grid lively but cohesive) */
const ACCENTS = [
  ["#C19A6B", "#E1C699"], // gold -> light gold
  ["#B07A4A", "#E9C9A3"], // bronze -> sand
  ["#8C4A4A", "#D7A39B"], // maroon -> rose
  ["#6B5B2A", "#D9C886"], // olive -> straw
  ["#7A4E8A", "#D3B6E6"], // plum -> lavender
  ["#5B0E2D", "#E7BFA6"], // deep maroon -> peach gold
];

function CategoryCard({ cat, idx }) {
  const [from, to] = ACCENTS[idx % ACCENTS.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ duration: 0.5, ease: EASE, delay: idx * 0.04 }}
      className="group relative rounded-2xl p-[2px]"
      style={{
        background: `linear-gradient(135deg, ${from}, ${to})`,
        boxShadow: "inset 0 0 0 1px rgba(0,0,0,.04)",
      }}
      aria-label={`${cat.title} category`}
    >
      {/* stitched border illusion */}
      <div
        className="pointer-events-none absolute inset-[2px] rounded-[1rem]"
        style={{
          background:
            "repeating-linear-gradient(90deg, transparent 0 6px, rgba(0,0,0,.06) 6px 7px)",
          mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          padding: 2,
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          borderRadius: 14,
        }}
      />

      <Link
        to={`/collections/${cat.title.toLowerCase()}`}
        className="block rounded-[1rem] bg-white overflow-hidden relative"
      >
        {/* Image layer */}
        <motion.img
          src={imgVariant(cat.imageBase, 900)}
          alt={cat.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover aspect-square"
          whileHover={{ scale: 1.04, y: -2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* mesh tint + vignette for legibility */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(120% 80% at 70% 20%, rgba(0,0,0,0.0) 0%, rgba(0,0,0,0.35) 70%), linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
            mixBlendMode: "multiply",
          }}
        />

        {/* floating label (no bulky pill) */}
        <div className="absolute left-3 right-3 bottom-3 flex items-center gap-2">
          <div className="min-w-0">
            <h3 className="text-white font-semibold leading-tight truncate drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              {cat.title}
            </h3>
            {/* micro hairline grows on hover */}
            <span
              className="block h-[2px] w-10 rounded-full mt-1 transition-all duration-500"
              style={{
                background: `linear-gradient(90deg, ${to}, ${from})`,
              }}
            />
          </div>

          {/* count chip (if provided) */}
          {typeof cat.count === "number" && (
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur px-2 py-0.5 text-[11px] text-black/70 border border-white/70">
              {cat.count}
            </span>
          )}
        </div>

        {/* corner “Shop” ribbon that peeks on hover */}
        <span
          className="absolute right-2 top-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] rounded-full px-2.5 py-1 text-[11px] font-medium text-black shadow"
          style={{ background: `linear-gradient(90deg, ${to}, ${from})` }}
        >
          Shop <ArrowRight size={12} className="inline-block ml-1" />
        </span>

        {/* focus ring for a11y */}
        <span className="absolute inset-0 rounded-[1rem] ring-0 ring-offset-0 focus-within:ring-2 focus-within:ring-[#C19A6B]/40" />
      </Link>
    </motion.div>
  );
}

function FeaturedCollections() {
  return (
    <section className="max-w-7xl mx-auto px-4 pb-16">
      {/* Section Title */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-xs tracking-[0.15em] uppercase text-black/50">
            Curated Style Edit
          </p>
          <h2 className="text-3xl md:text-4xl font-bold mt-1">
            Featured Collections
          </h2>
        </div>
        <Link
          to="/collections"
          className="text-sm inline-flex items-center gap-1.5 hover:gap-2 transition-all"
        >
          View all <ArrowRight size={14} />
        </Link>
      </div>

      {/* Unique Layout */}
      <div className="grid md:grid-cols-3 gap-4">
        {/* Large Feature Card */}
        {featuredCollections[0] && (
          <FeatureCard
            c={featuredCollections[0]}
            className="md:row-span-2 h-[500px]"
            idx={0}
          />
        )}

        {/* Right Column Cards */}
        <div className="grid gap-4">
          {featuredCollections.slice(1, 3).map((c, i) => (
            <FeatureCard
              key={c.title}
              c={c}
              className="h-[240px]"
              idx={i + 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ c, className, idx }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ duration: 0.5, ease: EASE, delay: idx * 0.05 }}
      className={`group relative rounded-2xl overflow-hidden ${className}`}
      style={{ willChange: "transform, opacity" }}
    >
      <motion.div whileHover="hover" className="h-full">
        <Link to={c.href} className="block w-full h-full">
          {/* Background Image */}
          <img
            src={imgVariant(c.imageBase, 1200)}
            alt={c.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
          />

          {/* Warm tint overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent mix-blend-multiply" />

          {/* Text block */}
          <div className="absolute bottom-0 left-0 w-full p-6">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="text-white"
            >
              <h3 className="text-xl md:text-2xl font-semibold tracking-wide">
                {c.title}
              </h3>
              <motion.div
                className="h-[2px] bg-white/60 mt-1 mb-2"
                initial={{ width: 44 }}
                variants={{ hover: { width: 200 } }}
                transition={{ duration: 0.95, ease: EASE }}
              />
              <p className="text-sm text-white/90 mt-3">{c.desc}</p>

              {/* CTA */}
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                Shop Now <ArrowRight size={14} />
              </span>
            </motion.div>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}

function ArtisanStory() {
  const base = "https://images.unsplash.com/photo-1583394838336-acd977736f90";
  const alt1 = "https://images.unsplash.com/photo-1562391738-b6a9a3ac86f0";
  const alt2 = "https://images.unsplash.com/photo-1543168256-418811576931";

  const STEPS = [
    {
      icon: <Palette size={16} />,
      title: "Natural Dyeing",
      desc: "Plant-based hues, low impact",
    },
    {
      icon: <Ruler size={16} />,
      title: "Warping",
      desc: "Precision-aligned yarns",
    },
    {
      icon: <Scissors size={16} />,
      title: "Weaving",
      desc: "Handloom—one pick at a time",
    },
    {
      icon: <Package size={16} />,
      title: "Finishing",
      desc: "Washed, pressed, ready",
    },
  ];

  const MARQUEE = [
    "Sambalpur",
    "Bargarh",
    "Nuapatna",
    "Sonepur",
    "Boudh",
    "Barpali",
    "Padampur",
    "Balangir",
  ];

  return (
    <section
      className="relative overflow-hidden bg-gradient-to-br from-rose-100 via-amber-50 to-orange-100"
      aria-labelledby="artisan-title"
    >
      {/* soft background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#FFF8F0] via-[#FFF3E9] to-white" />
      {/* discreet pattern */}
      <div
        className="absolute inset-0 -z-10 opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 16px 16px, #5B0E2D 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 py-16 grid md:grid-cols-2 gap-10">
        {/* Left: Collage + badge */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -60px 0px" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative"
        >
          {/* heritage badge */}
          <div className="absolute -left-1 -top-3 md:-left-3 md:-top-5 z-10">
            <div className="relative w-28 h-28 rounded-full bg-white shadow-md border border-[#E8DFD4] grid place-items-center">
              <div className="text-center">
                <Award className="mx-auto text-[#C19A6B]" size={22} />
                <div className="text-[10px] tracking-widest uppercase text-black/60 mt-1">
                  Since
                </div>
                <div className="text-sm font-semibold">2018</div>
              </div>
              <span className="absolute inset-0 rounded-full ring-1 ring-[#C19A6B]/40" />
            </div>
          </div>

          {/* Photo collage */}
          <div className="grid grid-cols-6 grid-rows-6 gap-3">
            {/* large */}
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="col-span-6 row-span-4 rounded-3xl overflow-hidden border border-[#E8DFD4] shadow-sm"
            >
              <img
                src={imgVariant(base, 1200)}
                srcSet={`${imgVariant(base, 800)} 800w, ${imgVariant(
                  base,
                  1200
                )} 1200w`}
                sizes="(max-width: 768px) 100vw, 50vw"
                alt="Artisan weaving on handloom"
                className="w-full h-[20rem] md:h-[24rem] object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
                loading="lazy"
                decoding="async"
              />
            </motion.div>

            {/* small 1 */}
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="col-span-3 row-span-2 rounded-2xl overflow-hidden border border-[#E8DFD4] shadow-sm"
            >
              <img
                src={imgVariant(alt1, 700)}
                srcSet={`${imgVariant(alt1, 500)} 500w, ${imgVariant(
                  alt1,
                  700
                )} 700w`}
                sizes="(max-width: 768px) 49vw, 24vw"
                alt="Yarn dyeing close-up"
                className="w-full h-40 object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.04]"
                loading="lazy"
                decoding="async"
              />
            </motion.div>

            {/* small 2 */}
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="col-span-3 row-span-2 rounded-2xl overflow-hidden border border-[#E8DFD4] shadow-sm"
            >
              <img
                src={imgVariant(alt2, 700)}
                srcSet={`${imgVariant(alt2, 500)} 500w, ${imgVariant(
                  alt2,
                  700
                )} 700w`}
                sizes="(max-width: 768px) 49vw, 24vw"
                alt="Handloom shuttle and threads"
                className="w-full h-40 object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.04]"
                loading="lazy"
                decoding="async"
              />
            </motion.div>
          </div>

          {/* location chip */}
          {/* <div className="mt-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur px-3 py-1.5 text-[12.5px] border border-white/70">
              <MapPin size={14} className="text-[#5B0E2D]" />
              <span className="text-black">Sambalpur, Odisha</span>
            </span>
          </div> */}

          {/* CTAs */}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-medium text-black"
              style={{ background: "linear-gradient(90deg, #E1C699, #C19A6B)" }}
            >
              Read our story <ChevronRight size={16} />
            </Link>
            <Link
              to="/artisans"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 border border-black/15 bg-white/80 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B0E2D]/30"
            >
              Meet the artisans <ChevronRight size={16} />
            </Link>
          </div>
        </motion.div>

        {/* Right: Story, marquee, timeline, CTA */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -60px 0px" }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.06 }}
          className="flex flex-col"
        >
          <p className="text-[12px] uppercase tracking-[0.15em] text-black/60">
            Our Purpose
          </p>
          <h3
            id="artisan-title"
            className="mt-1 text-2xl md:text-3xl font-semibold leading-tight"
          >
            Every Saree Supports Our Artisans
          </h3>

          <p className="mt-3 text-black/70 md:text-[1.02rem] leading-relaxed">
            We work directly with weaving communities across Odisha. Your
            purchase sustains heritage craft, fair wages, and rural
            livelihoods—keeping Sambalpuri traditions alive for generations.
          </p>

          {/* marquee */}
          <div className="relative mt-4 rounded-xl border border-[#E8DFD4] bg-white overflow-hidden">
            <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent pointer-events-none" />
            <div className="marquee whitespace-nowrap py-2 text-[13px] text-black/70">
              {MARQUEE.concat(MARQUEE).map((t, i) => (
                <span key={i} className="mx-4">
                  • {t}
                </span>
              ))}
            </div>
          </div>

          {/* timeline */}
          <div className="mt-6 grid grid-cols-[8px_1fr] gap-x-4 gap-y-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="contents">
                {/* node */}
                <div className="relative">
                  <span className="block w-2 h-2 rounded-full bg-[#C19A6B] mt-2" />
                  {i !== STEPS.length - 1 && (
                    <span className="absolute left-1 top-3 w-[2px] h-[calc(100%+12px)] bg-[#E8DFD4]" />
                  )}
                </div>
                {/* content */}
                <div className="rounded-xl bg-white border border-[#E8DFD4] p-3">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <span className="text-[#5B0E2D]">{s.icon}</span>
                    {s.title}
                  </div>
                  <div className="text-[12.5px] text-black/60 mt-0.5">
                    {s.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* quote */}
          <figure className="mt-6 rounded-2xl border border-[#E8DFD4] bg-white p-4">
            <blockquote className="text-[0.95rem] text-black/80 italic leading-relaxed">
              <Quote
                size={16}
                className="inline mr-2 -mt-1 text-[#C19A6B]"
                style={{ transform: "scaleX(-1)", display: "inline-block" }}
              />
              When you choose a Sambalpuri weave, you choose dignity for our
              artisans and a story worth wearing.
              <Quote size={16} className="inline ml-2 -mt-1 text-[#C19A6B]" />
            </blockquote>

            {/* Right-aligned author */}
            <figcaption className="mt-2 text-[12.5px] text-black/60 text-right">
              — Team Sambalpuri Vastra
            </figcaption>
          </figure>
        </motion.div>
      </div>

      {/* marquee keyframes */}
      <style>{`
        .marquee {
          animation: marquee 16s linear infinite;
        }
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee { animation: none; }
        }
      `}</style>
    </section>
  );
}

function TestimonialsSpotlight({
  items = TESTIMONIALS,
  title = "What people say",
}) {
  const [i, setI] = useState(0);
  const len = items.length;
  const prev = () => setI((p) => (p - 1 + len) % len);
  const next = () => setI((p) => (p + 1) % len);

  return (
    <section className="relative max-w-7xl mx-auto px-4 py-16">
      {/* Watermark quote */}
      <Quote
        className="absolute -z-10 text-black/5"
        size={220}
        style={{ top: "6%", left: "4%" }}
      />

      {/* Header + Controls */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-[12px] tracking-[0.15em] uppercase text-black/50">
            Testimonials
          </p>
          <h2 className="text-2xl md:text-3xl font-semibold mt-1">{title}</h2>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={prev}
            className="p-3 rounded-full backdrop-blur-md bg-gradient-to-br from-[#FFF8F0]/80 to-[#E1C699]/70 border border-white/40 shadow-lg hover:scale-105 hover:shadow-xl transition-all"
          >
            <ChevronLeft size={18} className="text-[#5B0E2D]" />
          </button>

          <button
            onClick={next}
            className="p-3 rounded-full backdrop-blur-md bg-gradient-to-br from-[#FFF8F0]/80 to-[#E1C699]/70 border border-white/40 shadow-lg hover:scale-105 hover:shadow-xl transition-all"
          >
            <ChevronRight size={18} className="text-[#5B0E2D]" />
          </button>
        </div>
      </div>

      {/* Cover-flow track */}
      <div className="relative h-[360px] md:h-[320px]">
        <div className="absolute inset-0 grid place-items-center">
          {/* Cards layered; center is index i */}
          {items.map((t, idx) => {
            const offset = (idx - i + len) % len; // 0 is center, 1 right, len-1 left
            // map offset to visual positions -2..2
            const logical = offset <= len / 2 ? offset : offset - len;

            // transforms
            const baseScale =
              logical === 0 ? 1 : logical === -1 || logical === 1 ? 0.92 : 0.85;
            const x = logical * 220; // spacing
            const rotY = logical * -18; // angle
            const zIndex = 10 - Math.abs(logical);

            return (
              <motion.article
                key={idx}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: baseScale }}
                transition={{ duration: 0.5, ease: EASE }}
                className="absolute will-change-transform"
                style={{ zIndex }}
              >
                <motion.div
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) next();
                    if (info.offset.x > 60) prev();
                  }}
                  whileTap={{ scale: 0.99 }}
                  animate={{
                    x,
                    rotateY: rotY,
                    filter: `blur(${Math.abs(logical) >= 2 ? 0.5 : 0}px)`,
                  }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className={[
                    "w-[86vw] sm:w-[520px] md:w-[520px]",
                    "rounded-3xl border shadow-sm bg-gradient-to-br from-white via-[#FFF8F0] to-[#FFF3E5]",
                    "px-6 py-5",
                    logical === 0 ? "ring-1 ring-[#E1C699]/60" : "",
                  ].join(" ")}
                  style={{
                    borderColor: "#E8DFD4",
                    transformStyle: "preserve-3d",
                  }}
                >
                  {/* Accent glow dot */}
                  <span
                    aria-hidden
                    className="absolute right-4 top-4 block w-2 h-2 rounded-full"
                    style={{
                      background: "#C19A6B",
                      boxShadow: "0 0 0 4px #C19A6B22, 0 0 18px #C19A6B66",
                    }}
                  />

                  {/* Header: avatar, name, role, rating */}
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={t.avatar}
                      alt={t.name}
                      className="w-12 h-12 rounded-full object-cover border"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">
                        {t.name}
                      </div>
                      <div className="text-[12px] text-black/50 truncate">
                        {t.role}
                      </div>
                    </div>
                    <RatingSmall rating={t.rating} />
                  </div>

                  {/* Quote */}
                  <div className="relative text-[15px] text-black/80 leading-relaxed">
                    <Quote
                      size={18}
                      className="absolute -left-1 -top-1 text-[#C19A6B]"
                      aria-hidden
                      style={{
                        transform: "scaleX(-1)",
                        display: "inline-block",
                      }}
                    />
                    <p className="pl-5 clamp-5">{t.text}</p>
                  </div>

                  {/* Bottom gradient hairline */}
                  <span
                    aria-hidden="true"
                    className="mt-4 block h-[2px] w-14 rounded bg-gradient-to-r from-[#E1C699] to-[#C19A6B]"
                  />
                </motion.div>
              </motion.article>
            );
          })}
        </div>

        {/* Mobile arrows */}
        <div className="md:hidden absolute inset-x-0 bottom-0 flex justify-center gap-3 mt-3">
          <button
            onClick={prev}
            className="p-2 rounded-full border bg-white/80 backdrop-blur hover:bg-white"
            aria-label="Previous"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={next}
            className="p-2 rounded-full border bg-white/80 backdrop-blur hover:bg-white"
            aria-label="Next"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Dots */}
      <div className="mt-6 flex justify-center gap-2">
        {items.map((_, di) => (
          <button
            key={di}
            onClick={() => setI(di)}
            aria-label={`Go to testimonial ${di + 1}`}
            className="h-2.5 w-2.5 rounded-full transition-all"
            style={{
              background:
                di === i ? "linear-gradient(90deg,#E1C699,#C19A6B)" : "#E5E2DD",
              transform: di === i ? "scale(1.2)" : "scale(1)",
            }}
          />
        ))}
      </div>

      {/* clamp helper */}
      <style>{`
        .clamp-5 { display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
      `}</style>
    </section>
  );
}

function RatingSmall({ rating = 0 }) {
  const full = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div className="ml-auto inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur px-2 py-0.5 border text-amber-600 text-[12px]">
      <Star size={12} className="fill-current" /> {full}/5
    </div>
  );
}

function ProductMosaic({ currency }) {
  if (!Array.isArray(sampleProducts) || sampleProducts.length === 0)
    return null;

  // helper: safely get a product even if < 6 items
  const getP = (i) => sampleProducts[i % sampleProducts.length];

  return (
    <section className="max-w-7xl mx-auto px-4 pb-12">
      {/* Header */}
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-[11px] tracking-[0.15em] uppercase text-black/50">
            Curated for You
          </p>
          <h2 className="text-xl md:text-2xl font-semibold">The Loom Edit</h2>
        </div>
        <Link
          to="/collections/sarees"
          className="text-xs md:text-sm inline-flex items-center gap-1 underline underline-offset-4"
        >
          View all <ArrowRight size={14} />
        </Link>
      </div>

      {/* EXACT MOSAIC LAYOUT (3 columns, fixed placements) */}
      <div
        className="
          grid gap-4
          grid-cols-3
          auto-rows-[200px] md:auto-rows-[240px] lg:auto-rows-[280px]
        "
      >
        {/* 1) Top-wide (spans 2 cols, 1 row) */}
        <div className="col-span-2 row-span-1 col-start-1 row-start-1">
          <MosaicCard p={getP(0)} currency={currency} />
        </div>

        {/* 2) Left-tall (spans 1 col, 2 rows) */}
        <div className="col-span-1 row-span-2 col-start-1 row-start-2">
          <MosaicCard p={getP(1)} currency={currency} />
        </div>

        {/* 3) Middle-top (1x1) */}
        <div className="col-span-1 row-span-1 col-start-2 row-start-2">
          <MosaicCard p={getP(2)} currency={currency} />
        </div>

        {/* 4) Middle-bottom (1x1) */}
        <div className="col-span-1 row-span-1 col-start-2 row-start-3">
          <MosaicCard p={getP(3)} currency={currency} />
        </div>

        {/* 5) Right-top (1x1) */}
        <div className="col-span-1 row-span-2 col-start-3 row-start-1">
          <MosaicCard p={getP(4)} currency={currency} />
        </div>

        {/* 6) Right-bottom (1x1) */}
        <div className="col-span-1 row-span-1 col-start-3 row-start-3">
          <MosaicCard p={getP(5)} currency={currency} />
        </div>
      </div>
    </section>
  );
}

function MosaicCard({ p, currency }) {
  return (
    <Link
      to={`/product/${p.id}`}
      className="relative block w-full h-full overflow-hidden rounded-xl border border-neutral-200 group bg-white"
      aria-label={p.name}
    >
      {/* Image with smooth zoom & slight lift on hover */}
      <img
        src={imgVariant(p.imageBase, 1200)}
        alt={p.name}
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] group-hover:-translate-y-1"
        loading="lazy"
        decoding="async"
      />

      {/* Smooth fading gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent transition-opacity duration-700 ease-out group-hover:opacity-90" />

      {/* Price: always-readable corner capsule */}
      <div className="absolute top-2 right-2">
        <span
          className="
      inline-flex items-center
      rounded-full px-3 py-1
      text-white text-[12px] md:text-[14px] lg:text-[16px] font-semibold
      bg-black/65 backdrop-blur-sm
      ring-1 ring-white/25 shadow-sm
      transition-transform duration-300 ease-out
      group-hover:scale-[1.03]
    "
          style={{
            // subtle text outline for extra contrast on bright areas
            textShadow: "0 1px 1px rgba(0,0,0,.35), 0 0 2px rgba(0,0,0,.25)",
          }}
        >
          {formatFromINR(p.priceINR, currency)}
        </span>
      </div>

      {/* Banner caption with hairline */}
      <div className="absolute left-3 right-3 bottom-3 select-none transform translate-y-2 opacity-90 transition-all duration-700 ease-out group-hover:translate-y-0 group-hover:opacity-100">
        <h3 className="text-white font-semibold leading-tight text-[15px] md:text-[16px] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
          {p.name}
        </h3>
        <span className="mt-1 block h-[2px] w-12 rounded-full bg-gradient-to-r from-amber-300 to-amber-500 transition-all duration-500 ease-out group-hover:w-40" />
      </div>
    </Link>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  const thumbs = [
    "/assets/categories/saree7.jpeg",
    "/assets/categories/saree8.jpeg",
    "https://images.unsplash.com/photo-1600728616305-2e08f1301a2b",
    "https://images.unsplash.com/photo-1512436991641-6745cdb1723f",
    "https://images.unsplash.com/photo-1602416013833-1685b03209f2",
    "https://images.unsplash.com/photo-1520974722076-983f5f1fa8d8",
  ];

  return (
    <footer className="relative text-neutral-900">
      {/* Animated weave banner */}
      <div className="relative overflow-hidden">
        <div
          className="h-10 w-full animate-weave"
          style={{
            background:
              "repeating-linear-gradient(135deg,#FFF4E6 0 12px,#FCEAD5 12px 24px)",
            maskImage:
              "linear-gradient(to right, transparent 0, #000 10%, #000 90%, transparent 100%)",
          }}
        />
        {/* Slow shifting gold gradient band */}
        <div
          className="h-2 w-full animate-shift"
          style={{
            background:
              "linear-gradient(90deg,#5B0E2D,#C19A6B,#E1C699,#C19A6B,#5B0E2D)",
          }}
        />
      </div>

      {/* Body with diagonal animated background */}
      <div className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10 animate-bg"
          style={{
            background:
              "linear-gradient(120deg, #FFF8F0 0%, #FFEBD4 35%, #FCE2C2 55%, #FFEBD4 75%, #FFF8F0 100%)",
          }}
        />
        {/* ultra subtle dot weave */}
        <div
          className="absolute inset-0 -z-10 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 14px 14px, #5B0E2D 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="max-w-7xl mx-auto px-4">
          {/* Top: brand + newsletter */}
          <div className="py-10 grid gap-10 lg:grid-cols-5">
            {/* Brand / story */}
            <div className="lg:col-span-2">
              <div className="inline-flex items-center gap-2">
                <span className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-600 shadow-inner" />
                <span className="text-2xl font-serif font-semibold tracking-wide">
                  Sambalpuri <span className="text-yellow-700">Vastra</span>
                </span>
              </div>
              <p className="mt-3 text-[0.98rem] text-black/70 leading-relaxed max-w-md">
                Handwoven sarees from Odisha. Heritage craft, modern elegance,
                fair wages.
              </p>

              {/* Trust chips */}
              <div className="mt-4 flex flex-wrap gap-2 text-[12.5px]">
                <Chip
                  icon={<ShieldCheck size={14} />}
                  label="Authentic Craft"
                />
                <Chip icon={<Truck size={14} />} label="Fast Shipping" />
                <Chip icon={<RotateCcw size={14} />} label="Easy Returns" />
                <Chip icon={<Lock size={14} />} label="Secure Checkout" />
              </div>
            </div>

            {/* Newsletter */}
            <div className="lg:col-span-3">
              <div className="flex items-center gap-2 mb-2">
                <Mail size={16} className="text-black/70" />
                <div className="font-semibold tracking-wide">
                  Get new weaves & drops
                </div>
              </div>
              <form
                className="flex flex-col sm:flex-row gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  // TODO: submit to backend
                }}
              >
                <label htmlFor="footer-email" className="sr-only">
                  Your email
                </label>
                <input
                  id="footer-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="flex-1 px-4 py-2 rounded-full border border-black/10 bg-white/90 focus:outline-none focus:ring-2 focus:ring-[#C19A6B]/40"
                />
                <button
                  type="submit"
                  className="relative inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full text-black font-medium hover:brightness-105 transition
                             before:absolute before:inset-0 before:rounded-full before:p-[2px] before:bg-[conic-gradient(from_var(--a),#E1C699,#C19A6B,#E1C699)]
                             before:animate-cta before:-z-0"
                  style={{
                    background: "linear-gradient(90deg,#E1C699,#C19A6B)",
                  }}
                >
                  <span className="relative z-10">Subscribe</span>{" "}
                  <Send size={16} className="relative z-10" />
                </button>
                <input
                  type="text"
                  name="company"
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </form>
              <p className="mt-2 text-xs text-black/60">
                By subscribing, you agree to our{" "}
                <Link
                  to="/policies/privacy"
                  className="underline underline-offset-4"
                >
                  privacy policy
                </Link>
                .
              </p>

              {/* Socials */}
              <div className="mt-4 flex items-center gap-3">
                <Social href="https://instagram.com" label="Instagram">
                  <Instagram size={16} />
                </Social>
                <Social href="https://twitter.com" label="Twitter">
                  <Twitter size={16} />
                </Social>
                <Social href="https://youtube.com" label="YouTube">
                  <Youtube size={16} />
                </Social>
              </div>
            </div>
          </div>

          {/* Links + Animated IG strip */}
          <div className="pb-2 grid gap-10 lg:grid-cols-4">
            <FooterCol title="Help">
              <FooterLink to="/contact">Contact</FooterLink>
              <FooterLink to="/policies/shipping">Shipping</FooterLink>
              <FooterLink to="/policies/returns">
                Returns & Exchanges
              </FooterLink>
              <FooterLink to="/track">Track Order</FooterLink>
            </FooterCol>

            <FooterCol title="About">
              <FooterLink to="/about">Our Story</FooterLink>
              <FooterLink to="/artisans">Meet the Artisans</FooterLink>
              <FooterLink to="/sustainability">Sustainability</FooterLink>
              <FooterLink to="/care">Care Guide</FooterLink>
            </FooterCol>

            <FooterCol title="We Accept">
              <Badges />
              <div className="mt-2 text-[12px] text-black/60 inline-flex items-center gap-2">
                <Lock size={14} /> 256-bit SSL encryption
              </div>
            </FooterCol>

            <FooterCol title="From the Loom">
              <div className="grid grid-cols-3 gap-2">
                {thumbs.map((src, i) => (
                  <a
                    key={i}
                    href="#"
                    aria-label="Instagram post"
                    className="group relative block overflow-hidden rounded-lg border border-black/10"
                    style={{ animation: `fadeInUp .6s ease ${i * 70}ms both` }}
                  >
                    <img
                      src={`${src}?w=300&q=80&auto=format&fit=crop`}
                      alt=""
                      className="w-full h-20 object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                  </a>
                ))}
              </div>
              <Link
                to="/journal"
                className="mt-3 inline-flex items-center gap-1 text-sm text-[#5B0E2D] hover:text-[#3E0D23]"
              >
                See more <ArrowRight size={14} />
              </Link>
            </FooterCol>
          </div>

          {/* Animated offer ticker */}
          <div className="mt-8 overflow-hidden rounded-xl border border-[#E8DFD4] bg-white">
            <div className="relative px-3 py-2 whitespace-nowrap text-[13px] text-black/70 animate-ticker">
              <span className="mx-6">• Free Shipping in India over ₹999</span>
              <span className="mx-6">• Worldwide Express via DHL</span>
              <span className="mx-6">• Easy 7-day Returns</span>
              <span className="mx-6">• COD Available in India</span>
              <span className="mx-6">
                • Secure Payments (UPI / Cards / PayPal)
              </span>
              <span className="mx-6">• Authentic Handloom Guaranteed</span>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-6 pt-4 border-t text-xs text-black/60 flex flex-col md:flex-row items-center justify-between gap-2">
            <div>© {year} Sambalpuri Vastra. All rights reserved.</div>
            <div className="flex items-center gap-4">
              <FooterLinkSoft to="/policies/privacy">Privacy</FooterLinkSoft>
              <FooterLinkSoft to="/policies/terms">Terms</FooterLinkSoft>
              <FooterLinkSoft to="/policies/cookies">Cookies</FooterLinkSoft>
            </div>
          </div>
        </div>
      </div>

      {/* Keyframes (scoped) */}
      <style>{`
        @keyframes weave { 0%{transform:translateX(0)} 100%{transform:translateX(-20%)} }
        @keyframes shift { 0%{background-position:0%} 100%{background-position:200%} }
        @keyframes bgShift { 0%{background-position:0% 0%} 100%{background-position:200% 200%} }
        @keyframes ticker { 0% { transform: translateX(0) } 100% { transform: translateX(-50%) } }
        @keyframes cta { 0% { --a: 0deg } 100% { --a: 360deg } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: translateY(0) } }

        .animate-weave { animation: weave 20s linear infinite; }
        .animate-shift { background-size: 200% 100%; animation: shift 18s linear infinite; }
        .animate-bg { background-size: 200% 200%; animation: bgShift 16s ease-in-out infinite alternate; }
        .animate-ticker { width: max-content; animation: ticker 16s linear infinite; }
        .before\\:animate-cta::before { animation: cta 6s linear infinite; mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
      `}</style>
    </footer>
  );
}

/* ---------- little building blocks ---------- */
function Chip({ icon, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-3 py-1 hover:shadow-sm transition">
      {icon} {label}
    </span>
  );
}

function Social({ href, label, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="p-2 rounded-full border border-black/10 hover:bg-black/5 transition hover:rotate-3 active:scale-95"
    >
      {children}
    </a>
  );
}

function FooterCol({ title, children }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-[0.18em] text-black/60 mb-2 font-semibold">
        {title}
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function FooterLink({ to, children }) {
  return (
    <Link
      to={to}
      className="group flex flex-col text-sm text-black/85 hover:text-black"
    >
      <span className="relative w-fit">
        {children}
        <span className="absolute left-0 -bottom-0.5 block h-[2px] w-0 bg-gradient-to-r from-amber-300 to-amber-600 rounded transition-all duration-300 group-hover:w-full" />
      </span>
    </Link>
  );
}

function FooterLinkSoft({ to, children }) {
  return (
    <Link to={to} className="hover:underline hover:text-black">
      {children}
    </Link>
  );
}

function Badges() {
  const items = [
    { icon: <MdPayment size={20} color="#e76f51" />, label: "UPI" },
    { icon: <FaCcVisa size={20} color="#1a1f71" />, label: "Visa" },
    { icon: <FaCcMastercard size={20} color="#eb001b" />, label: "Mastercard" },
    { icon: <FaCcAmex size={20} color="#2e77bb" />, label: "Amex" },
    { icon: <FaPaypal size={20} color="#003087" />, label: "PayPal" },
    { icon: <FaStripe size={20} color="#635bff" />, label: "Stripe" },
    { icon: <SiGooglepay size={20} color="#34a853" />, label: "GPay" },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((t, i) => (
        <span
          key={i}
          className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-black/10 text-[12px] bg-white hover:shadow-sm transition"
        >
          {t.icon}
          {t.label}
        </span>
      ))}
    </div>
  );
}

/*************************
 * Page
 *************************/
export default function Homepage() {
  // Region detection (very naive):
  const [region, setRegion] = useState("IN");
  useEffect(() => {
    const lang = navigator.language || "en-IN";
    if (!lang.includes("IN")) setRegion("GLOBAL");
  }, []);

  const [currency, setCurrency] = usePersistentCurrency(region);

  // SEO JSON-LD
  const websiteJSON = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Sambalpuri Vastra",
      url: "https://yourdomain.com",
      potentialAction: {
        "@type": "SearchAction",
        target: "https://yourdomain.com/search?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    }),
    []
  );

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Seo
        title="Sambalpuri Sarees – Handwoven • Worldwide Shipping"
        description="Authentic Sambalpuri sarees from Odisha. Free COD in India, global delivery with easy returns."
        canonical="https://yourdomain.com/"
        jsonLd={websiteJSON}
      />

      <Header region={region} currency={currency} setCurrency={setCurrency} />
      <RegionBanner region={region} />
      <Hero region={region} />
      <InfoStrip />
      <Categories />
      <FeaturedCollections />
      <ArtisanStory />
      <StatsSandbox />
      <TestimonialsSpotlight />
      <ProductMosaic currency={currency} />
      <Footer />
    </div>
  );
}
