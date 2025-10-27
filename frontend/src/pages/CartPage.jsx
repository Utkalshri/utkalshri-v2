// src/pages/CartPage.jsx — Premium/Elegant redesign with currency conversion
import { useCart } from "../hooks/useCart";
import { useNavigate, Link } from "react-router-dom";
import { Header, RegionBanner, Footer } from "./Homepage";
import { useCurrency } from "../hooks/useCurrency";
import { useRegion } from "../hooks/useRegion";
import { formatFromINR } from "../utils/money";
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag, ShieldCheck } from "lucide-react";

function Price({ inr, currency, rates, className = "" }) {
  return (
    <span className={className}>{formatFromINR(Number(inr || 0), currency, rates)}</span>
  );
}

export default function CartPage() {
  const { cart, removeFromCart, updateQty } = useCart();
  const { currency, rates, setCurrency } = useCurrency();
  const { region } = useRegion();
  const navigate = useNavigate();

  const subtotalINR = cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);

  const EmptyState = () => (
    <div className="text-center py-16 px-6 bg-gradient-to-b from-white to-neutral-50 rounded-3xl border border-black/5">
      <div className="mx-auto w-14 h-14 grid place-items-center rounded-2xl bg-white border border-black/10 shadow-sm">
        <ShoppingBag size={22} className="text-neutral-700" />
      </div>
      <h2 className="mt-4 text-xl md:text-2xl font-semibold">Your cart is empty</h2>
      <p className="mt-1 text-neutral-600 max-w-md mx-auto">Browse our latest collection and add items to your cart to see them here.</p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-black text-white px-5 py-2.5 text-sm font-medium shadow-sm hover:bg-neutral-800 active:scale-[0.99] transition"
      >
        Continue shopping <ArrowRight size={16} />
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Header region={region} currency={currency} setCurrency={setCurrency} />
      <RegionBanner region={region} />

      <div className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* LEFT - Products */}
        <section className="lg:col-span-2">
          <div className="flex items-end justify-between mb-5">
            <h1 className="text-2xl md:text-3xl font-semibold">Shopping Cart</h1>
            {cart.length > 0 && (
              <div className="text-sm text-neutral-600">{cart.length} {cart.length === 1 ? "item" : "items"}</div>
            )}
          </div>

          {cart.length === 0 ? (
            <EmptyState />)
          : (
            <div className="space-y-4">
              {cart.map((item) => {
                const lineINR = Number(item.price || 0) * Number(item.qty || 0);
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-black/10 bg-white shadow-sm p-3 sm:p-4"
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="w-24 h-28 sm:w-28 sm:h-32 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-neutral-100">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full grid place-items-center text-neutral-400">—</div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="font-medium leading-snug line-clamp-2">{item.name}</h3>
                            <div className="mt-1 text-neutral-700">
                              <Price inr={item.price} currency={currency} rates={rates} className="font-semibold" />
                            </div>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="p-2 rounded-full border border-black/10 text-red-600 hover:bg-red-50 transition"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          {/* Qty stepper */}
                          <div className="inline-flex items-center rounded-full border border-black/10 overflow-hidden">
                            <button
                              onClick={() => updateQty(item.id, Math.max(1, Number(item.qty || 1) - 1))}
                              className="px-3 py-2 hover:bg-neutral-50"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={14} />
                            </button>
                            <div className="px-3 py-1.5 min-w-[2.5rem] text-center font-medium">{item.qty}</div>
                            <button
                              onClick={() => updateQty(item.id, Number(item.qty || 0) + 1)}
                              className="px-3 py-2 hover:bg-neutral-50"
                              aria-label="Increase quantity"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          {/* Line total */}
                          <div className="text-right">
                            <div className="text-sm text-neutral-500">Line total</div>
                            <div className="text-base font-semibold">
                              <Price inr={lineINR} currency={currency} rates={rates} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* RIGHT - Order Summary */}
        <aside className="lg:sticky lg:top-20 h-fit">
          <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Order Summary</h2>

            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <Price inr={subtotalINR} currency={currency} rates={rates} />
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-emerald-700 font-medium">Free</span>
              </div>
            </div>

            <hr className="my-4" />

            <div className="flex justify-between items-baseline">
              <span className="text-base font-semibold">Total</span>
              <div className="text-xl font-semibold">
                <Price inr={subtotalINR} currency={currency} rates={rates} />
              </div>
            </div>

            <button
              onClick={() => navigate("/checkout")}
              className="mt-5 w-full rounded-full py-3 text-black font-medium shadow-sm hover:shadow transition active:scale-[0.99]"
              style={{ background: "linear-gradient(90deg,#E1C699,#C19A6B)" }}
              disabled={cart.length === 0}
            >
              Proceed to Checkout
            </button>

            <div className="mt-3 text-center text-xs text-neutral-500">
              <span className="inline-flex items-center gap-1"><ShieldCheck size={12} /> Secure checkout</span>
            </div>

            <div className="mt-4 text-center text-xs text-neutral-500">
              <Link to="/" className="hover:underline">Or continue shopping</Link>
            </div>
          </div>
        </aside>
      </div>

      <Footer />
    </div>
  );
}
