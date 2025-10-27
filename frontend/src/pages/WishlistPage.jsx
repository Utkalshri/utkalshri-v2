// src/pages/WishlistPage.jsx — Premium/Elegant redesign
import { useCart } from "../hooks/useCart";
import { Header, RegionBanner, Footer } from "./Homepage";
import { useCurrency } from "../hooks/useCurrency";
import { useRegion } from "../hooks/useRegion";
import { useNavigate, Link } from "react-router-dom";
import { HeartOff, ShoppingCart, Sparkles, ArrowRight, ImageOff } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { formatFromINR } from "../utils/money";

function Price({ currency, valueINR, rates }) {
  // valueINR is stored in INR in your wishlist
  return <span className="font-semibold tracking-wide">
    {formatFromINR(Number(valueINR || 0), currency, rates)}
  </span>;
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 bg-gradient-to-b from-white to-neutral-50 rounded-3xl border border-black/5">
      <div className="relative mb-4">
        <div className="absolute inset-0 blur-2xl opacity-30 bg-rose-200/60 rounded-full" />
        <div className="relative size-16 grid place-items-center rounded-2xl bg-white border border-black/10 shadow-sm">
          <Sparkles className="text-rose-500" size={22} />
        </div>
      </div>
      <h2 className="text-xl md:text-2xl font-semibold">Your wishlist is empty</h2>
      <p className="mt-1 text-neutral-600 max-w-md">
        Save your favourite pieces to keep an eye on drops, price changes, and quick checkout later.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-black text-white px-5 py-2.5 text-sm font-medium shadow-sm hover:bg-neutral-800 active:scale-[0.99] transition"
      >
        Continue shopping <ArrowRight size={16} />
      </Link>
    </div>
  );
}

export default function WishlistPage() {
  const { wishlist, removeFromWishlist, addToCart, wishlistCount, pendingWish } = useCart();
  const { currency, setCurrency, rates } = useCurrency();
  const { region } = useRegion();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      navigate("/login?redirect=/wishlist");
    }
  }, [user, navigate]);

  if (!user) return null; // prevent flicker

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Header region={region} currency={currency} setCurrency={setCurrency} />
      <RegionBanner region={region} />

      {/* Top bar */}
      <div className="border-y border-black/5 bg-white/60 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm text-neutral-600">Wishlist</span>
            <span className="inline-flex items-center justify-center text-xs px-2 py-0.5 rounded-full bg-neutral-100 border border-black/10">
              {wishlistCount}
            </span>
          </div>
          <div className="text-xs text-neutral-500">
            Signed in · Region: <b>{region}</b>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto p-6">
        <h1 className="text-2xl md:text-3xl font-semibold mb-6">My Wishlist</h1>

        {wishlistCount === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((item) => {
              const busy = !!pendingWish[String(item.id)];
              return (
                <div
                  key={item.id}
                  className="group relative overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Image */}
                  <div className="relative aspect-[4/3] bg-neutral-100">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-neutral-400">
                        <ImageOff />
                      </div>
                    )}

                    {/* Floating remove button */}
                    <button
                      onClick={() => !busy && removeFromWishlist(item.id)}
                      className={`absolute right-3 top-3 p-2 rounded-full border bg-white/90 backdrop-blur text-red-600 hover:bg-white transition shadow-sm disabled:opacity-60 ${
                        busy ? "cursor-not-allowed" : ""
                      }`}
                      title="Remove from wishlist"
                      aria-label="Remove from wishlist"
                      disabled={busy}
                      aria-busy={busy}
                    >
                      <HeartOff size={16} />
                    </button>

                    {/* Subtle bottom gradient */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/5 to-transparent" />
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-semibold leading-snug line-clamp-2 min-h-[2.6em]">{item.name}</h3>
                    <div className="mt-1 text-neutral-700">
                      <Price currency={currency} rates={rates} valueINR={item.price ?? item.priceINR ?? 0} />
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={async () => {
                          if (busy) return;
                          await addToCart({ ...item, price: Number(item.price ?? item.priceINR ?? 0), qty: 1 });
                          await removeFromWishlist(item.id);
                          navigate("/cart");
                        }}
                        className={`flex-1 inline-flex items-center justify-center gap-1 rounded-full px-4 py-2.5 text-sm font-medium text-black shadow-sm transition active:scale-[0.98] disabled:opacity-60 ${
                          busy ? "cursor-not-allowed" : "hover:shadow"
                        }`}
                        style={{ background: "linear-gradient(90deg,#E1C699,#C19A6B)" }}
                        disabled={busy}
                        aria-busy={busy}
                      >
                        <ShoppingCart size={16} />
                        Move to Cart
                      </button>

                      {/* Secondary remove for accessibility on mobile */}
                      {/* <button
                        onClick={() => !busy && removeFromWishlist(item.id)}
                        className="px-3 py-2 rounded-full border border-black/10 bg-white text-red-600 hover:bg-red-50 transition disabled:opacity-60"
                        disabled={busy}
                        aria-busy={busy}
                        title="Remove"
                        aria-label="Remove"
                      >
                        <HeartOff size={16} />
                      </button> */}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
