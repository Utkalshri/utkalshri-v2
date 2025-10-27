// src/pages/CheckoutPage.jsx — RPC-only checkout w/ coupon/referral, realtime status
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import { Header, RegionBanner, Footer } from "./Homepage";
import { useCurrency } from "../hooks/useCurrency";
import { useRegion } from "../hooks/useRegion";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../lib/supabase";
import { formatFromINR } from "../utils/money";
import CouponBox from "../components/cart/CouponBox";
import {
  CreditCard, Home, Mail, User2, Lock, Truck,
  ArrowRight, Loader2, CheckCircle2, Clock
} from "lucide-react";

function Money({ inr, currency, rates, className = "" }) {
  return <span className={className}>{formatFromINR(Number(inr || 0), currency, rates)}</span>;
}

// quick validators (client-side only; we never store card data)
const onlyDigits = (v) => v.replace(/\D/g, "");
const validCardNumber = (v) => /^\d{16}$/.test(onlyDigits(v));
const validExpiry = (v) => {
  const m = v.trim().match(/^(\d{2})\s*\/\s*(\d{2})$/);
  if (!m) return false;
  const mm = +m[1], yy = +m[2];
  return mm >= 1 && mm <= 12 && yy >= 0 && yy <= 99;
};
const validCvv = (v) => /^\d{3,4}$/.test(v.trim());
const validUpi = (v) => /^[\w.-]{2,}@[A-Za-z]{2,}$/.test(v.trim());
const last4 = (v) => onlyDigits(v).slice(-4);

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { region } = useRegion();
  const { currency, rates, setCurrency } = useCurrency();
  const { user } = useAuth();

  // cart context (includes codes + totals + payment + checkout)
  const {
    cart,
    buyNowItem, setBuyNowItem,
    discount, cartTotalServer, validationReason,
    paymentMethod, setPayMethod,
    placeOrder,
  } = useCart();

  // Local channel for prepaid: 'CARD' or 'UPI' (only for UI)
  const [payChannel, setPayChannel] = useState("CARD");

  // Normalize items (buy-now overrides cart)
  const items = useMemo(() => {
    if (buyNowItem) return [{ ...buyNowItem, qty: Number(buyNowItem.qty || 1) }];
    return (cart || []).map((it) => ({ ...it, qty: Number(it.qty || 1) }));
  }, [buyNowItem, cart]);

  // Client subtotal (server authoritative total is cartTotalServer)
  const subtotalINR = useMemo(
    () => items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.qty || 0), 0),
    [items]
  );
  const shippingINR = 0; // adjust if you add shipping later

  // Form state
  const [loading, setLoading] = useState(false);
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || "");
  const [email,   setEmail]    = useState(user?.email || "");
  const [address, setAddress]  = useState("");
  const [error,   setError]    = useState("");

  // Prepaid inputs
  const [cardName, setCardName]     = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState(""); // MM/YY
  const [cardCvv, setCardCvv]       = useState("");

  const [upiId, setUpiId] = useState("");

  // Realtime order status tracking
  const [liveOrderId, setLiveOrderId] = useState(null);
  const [liveStatus,  setLiveStatus]  = useState(null);
  const orderChannelRef = useRef(null);
  const pollRef = useRef(null);

  // Cleanup
  useEffect(() => {
    return () => {
      if (orderChannelRef.current) supabase.removeChannel(orderChannelRef.current);
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  // Poll fallback (if realtime channel errors)
  const startPolling = (orderId) => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      const { data } = await supabase
        .from("orders")
        .select("status")
        .eq("id", orderId)
        .maybeSingle();
      const s = data?.status?.toLowerCase();
      if (s) setLiveStatus(s);
      if (["processing","packed","shipped","out_for_delivery","delivered","cancelled","refunded"].includes(s || "")) {
        clearInterval(pollRef.current);
        pollRef.current = null;
        setTimeout(() => navigate("/account/orders"), 600);
      }
    }, 3000);
  };

  // Realtime watcher
  const watchOrder = (orderId) => {
    if (orderChannelRef.current) {
      supabase.removeChannel(orderChannelRef.current);
      orderChannelRef.current = null;
    }
    const ch = supabase
      .channel(`order-status-${orderId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders", filter: `id=eq.${orderId}` },
        (payload) => {
          const s = payload?.new?.status?.toLowerCase();
          if (s) setLiveStatus(s);
          if (["processing","packed","shipped","out_for_delivery","delivered","cancelled","refunded"].includes(s || "")) {
            setTimeout(() => navigate("/account/orders"), 600);
          }
        }
      )
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          startPolling(orderId);
        }
      });
    orderChannelRef.current = ch;
  };

  // --- Derived validity for prepaid section ---
  const cardValid =
    validCardNumber(cardNumber) && validExpiry(cardExpiry) && validCvv(cardCvv) && cardName.trim().length > 1;

  const upiValid = validUpi(upiId);

  // global form validity
  const baseValid = fullName.trim() && email.trim() && address.trim();
  const prepaidGate =
    paymentMethod !== "PREPAID" ||
    (payChannel === "CARD" ? cardValid : payChannel === "UPI" ? upiValid : false);
  const formValid = baseValid && prepaidGate;

  // Place order via server RPC (fn_checkout) using context
  const handlePlaceOrder = async () => {
    if (loading) return;
    if (!user) {
      navigate("/login?redirect=/checkout");
      return;
    }
    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Build safe customer payload (no card numbers stored)
      const payment_channel = paymentMethod === "PREPAID" ? payChannel : "COD";
      const payment_meta =
        payment_channel === "CARD"
          ? { card_last4: last4(cardNumber) || null, name_on_card: cardName || null }
          : payment_channel === "UPI"
          ? { upi_id: upiId || null }
          : null;

      const customer = {
        name: fullName,
        email,
        phone: user?.user_metadata?.phone || "",
        address,
        city: "",
        state: "",
        pincode: "",
        payment_channel,
        payment_meta, // safe, minimal note for admin
      };

      const res = await placeOrder(customer); // { ok, order_id, ... }
      const newOrderId = res?.order_id;
      if (!newOrderId) throw new Error("Order created but no order_id returned.");

      // Optimistic UI: buy-now reset; cart will be cleared by backend + realtime
      if (buyNowItem) setBuyNowItem(null);

      // Initial status (PREPAID -> pending_payment, COD -> processing)
      setLiveOrderId(newOrderId);
      setLiveStatus(paymentMethod === "COD" ? "processing" : "pending_payment");

      // Watch status in realtime
      watchOrder(newOrderId);
    } catch (e) {
      console.error("checkout failed:", e);
      const msg = e?.message || "Failed to place order";
      const details = e?.details ? ` — ${e.details}` : "";
      setError(`${msg}${details}`);
    } finally {
      setLoading(false);
    }
  };

  const EmptyState = () => (
    <div className="rounded-2xl border border-black/10 bg-white p-6 text-center">
      <p className="text-neutral-600">Your cart is empty.</p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 mt-4 rounded-full bg-black text-white px-4 py-2 text-sm hover:bg-neutral-800"
      >
        Continue shopping <ArrowRight size={16} />
      </Link>
    </div>
  );

  // helpers for switching payment tiles
  const selectCOD = () => { setPayMethod("COD"); setPayChannel(null); setError(""); };
  const selectCARD = () => { setPayMethod("PREPAID"); setPayChannel("CARD"); setError(""); };
  const selectUPI  = () => { setPayMethod("PREPAID"); setPayChannel("UPI");  setError(""); };

  const tileBase = "rounded-xl border p-3 cursor-pointer text-sm";
  const selectedTile = "border-black bg-black/[0.02]";
  const idleTile = "border-black/10 hover:bg-neutral-50";

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Header region={region} currency={currency} setCurrency={setCurrency} />
      <RegionBanner region={region} />

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* LEFT — Form */}
        <section className="lg:col-span-2 space-y-4">
          {/* Stepper */}
          <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="size-7 grid place-items-center rounded-full border border-black/10 bg-black text-white">1</div>
                <span>Information</span>
              </div>
              <div className="h-px flex-1 mx-3 bg-black/10" />
              <div className="flex items-center gap-2 opacity-70">
                <div className="size-7 grid place-items-center rounded-full border border-black/10">2</div>
                <span>Review</span>
              </div>
              <div className="h-px flex-1 mx-3 bg-black/10" />
              <div className="flex items-center gap-2 opacity-70">
                <div className="size-7 grid place-items-center rounded-full border border-black/10">3</div>
                <span>Confirmation</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
            <form onSubmit={(e) => { e.preventDefault(); handlePlaceOrder(); }} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium">Full Name</label>
                  <div className="mt-1 relative">
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="block w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 outline-none focus:ring-2 focus:ring-black/10"
                      placeholder="Your name"
                    />
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
                      <User2 size={16} />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium">Email</label>
                  <div className="mt-1 relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="block w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 outline-none focus:ring-2 focus:ring-black/10"
                      placeholder="you@example.com"
                    />
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
                      <Mail size={16} />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium">Shipping Address</label>
                <div className="mt-1 relative">
                  <textarea
                    rows={4}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    className="block w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 outline-none focus:ring-2 focus:ring-black/10"
                    placeholder="Street, City, State, ZIP / PIN"
                  />
                  <div className="pointer-events-none absolute right-3 top-3 text-neutral-400">
                    <Home size={16} />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-medium">Payment Method</label>
                <div className="mt-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className={`${tileBase} ${paymentMethod === "COD" ? selectedTile : idleTile}`}>
                    <input type="radio" name="payment" className="sr-only" checked={paymentMethod === "COD"} onChange={selectCOD} />
                    <div className="flex items-center gap-2">
                      <CreditCard size={14} />
                      Cash on Delivery
                    </div>
                  </label>

                  <label className={`${tileBase} ${paymentMethod === "PREPAID" && payChannel === "CARD" ? selectedTile : idleTile}`}>
                    <input type="radio" name="payment" className="sr-only" checked={paymentMethod === "PREPAID" && payChannel === "CARD"} onChange={selectCARD} />
                    <div className="flex items-center gap-2">
                      <CreditCard size={14} />
                      Credit/Debit Card
                    </div>
                  </label>

                  <label className={`${tileBase} ${paymentMethod === "PREPAID" && payChannel === "UPI" ? selectedTile : idleTile}`}>
                    <input type="radio" name="payment" className="sr-only" checked={paymentMethod === "PREPAID" && payChannel === "UPI"} onChange={selectUPI} />
                    <div className="flex items-center gap-2">
                      <CreditCard size={14} />
                      UPI
                    </div>
                  </label>
                </div>

                {paymentMethod === "COD" ? (
                  <div className="text-xs text-neutral-500 mt-2">
                    Referral benefits may require prepaid (if configured).
                  </div>
                ) : (
                  <div className="mt-3 rounded-lg border border-black/10 bg-neutral-50 p-3">
                    {payChannel === "CARD" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium">Name on card</label>
                          <input
                            className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10"
                            placeholder="As printed on card"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium">Card number</label>
                          <input
                            inputMode="numeric"
                            className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10"
                            placeholder="1234 5678 9012 3456"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => {
                              const v = e.target.value.replace(/[^\d ]/g, "");
                              setCardNumber(v);
                            }}
                          />
                          {!cardNumber ? null : (
                            <div className="mt-1 text-xs {validCardNumber(cardNumber) ? 'text-emerald-700' : 'text-rose-600'}">
                              {validCardNumber(cardNumber) ? "Looks good." : "Enter a 16-digit number"}
                            </div>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs font-medium">Expiry (MM/YY)</label>
                          <input
                            className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10"
                            placeholder="MM/YY"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium">CVV</label>
                          <input
                            inputMode="numeric"
                            className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10"
                            placeholder="3–4 digits"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                          />
                        </div>
                        <div className="sm:col-span-2 text-xs text-neutral-500">
                          We don’t store card details. You’ll be redirected to a secure gateway after we create the order.
                        </div>
                      </div>
                    )}

                    {payChannel === "UPI" && (
                      <div className="grid grid-cols-1 gap-3">
                        <div>
                          <label className="block text-xs font-medium">UPI ID</label>
                          <input
                            className="mt-1 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10"
                            placeholder="username@bank"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                          />
                          {!upiId ? null : (
                            <div className={`mt-1 text-xs ${upiValid ? "text-emerald-700" : "text-rose-600"}`}>
                              {upiValid ? "Looks good." : "Enter a valid UPI ID (e.g., name@bank)"}
                            </div>
                          )}
                        </div>
                        <div className="text-xs text-neutral-500">
                          We’ll create your order and then request payment via your UPI app.
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || items.length === 0 || !formValid}
                className="w-full rounded-full py-3 text-black font-medium shadow-sm hover:shadow transition active:scale-[0.99] disabled:opacity-60"
                style={{ background: "linear-gradient(90deg,#E1C699,#C19A6B)" }}
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="animate-spin" size={16} /> Placing Order…
                  </span>
                ) : (
                  "Place Order"
                )}
              </button>

              <div className="text-xs text-neutral-500 inline-flex items-center gap-1">
                <Lock size={12} /> 256-bit SSL encryption
              </div>
            </form>
          </div>
        </section>

        {/* RIGHT — Summary */}
        <aside className="lg:sticky lg:top-20 h-fit space-y-4">
          <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Order Summary</h2>

            {items.length === 0 ? (
              <div className="mt-3"><EmptyState /></div>
            ) : (
              <div className="mt-3 space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{item.name}</div>
                      <div className="text-sm text-neutral-600">× {item.qty}</div>
                    </div>
                    <div className="text-right font-semibold">
                      <Money inr={Number(item.price || 0) * Number(item.qty || 0)} currency={currency} rates={rates} />
                    </div>
                  </div>
                ))}

                <hr className="my-3" />

                {/* Coupon / Referral input */}
                <CouponBox />

                {validationReason && (
                  <div className="mt-2 text-xs text-rose-600">
                    {validationReason}
                  </div>
                )}

                <div className="flex justify-between text-sm mt-2">
                  <span>Subtotal</span>
                  <Money inr={subtotalINR} currency={currency} rates={rates} />
                </div>

                <div className="flex justify-between text-sm">
                  <span className="inline-flex items-center gap-1"><Truck size={14} /> Shipping</span>
                  <span className="text-emerald-700 font-medium">{shippingINR ? <Money inr={shippingINR} currency={currency} rates={rates} /> : "Free"}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span>Discount</span>
                  <span className="text-emerald-700 font-medium">- <Money inr={discount?.amount || 0} currency={currency} rates={rates} /></span>
                </div>

                <div className="flex justify-between items-baseline mt-2">
                  <span className="text-base font-semibold">Payable</span>
                  <div className="text-xl font-semibold">
                    <Money inr={cartTotalServer || Math.max(subtotalINR - (discount?.amount || 0), 0)} currency={currency} rates={rates} />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-black/10 bg-white p-4 text-sm text-neutral-700">
            <div className="flex items-center gap-2">
              <Lock size={16} />
              <div>
                <div className="font-medium">Secure & protected</div>
                <p className="text-neutral-600">We never store your card details. Payments are processed over an encrypted connection.</p>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Realtime status modal */}
      {liveOrderId && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 backdrop-blur-sm">
          <div className="w-[min(520px,95vw)] rounded-2xl border border-black/10 bg-white p-6 shadow-xl">
            <div className="flex items-center gap-2 mb-1">
              {liveStatus && ["delivered"].includes((liveStatus || "").toLowerCase()) ? (
                <CheckCircle2 className="text-emerald-600" size={18} />
              ) : (
                <Clock className="text-neutral-600" size={18} />
              )}
              <h3 className="text-lg font-semibold">Order #{String(liveOrderId).slice(0, 8)}…</h3>
            </div>
            <p className="text-sm text-neutral-600">
              {(() => {
                const s = (liveStatus || (paymentMethod === "COD" ? "processing" : "pending_payment")).toLowerCase();
                if (s === "pending_payment") return "Awaiting payment…";
                if (s === "processing") return "Processing your order…";
                if (s === "packed") return "Packed. Getting ready to ship…";
                if (s === "shipped") return "Shipped. On the way…";
                if (s === "out_for_delivery") return "Out for delivery…";
                if (s === "delivered") return "Delivered. Redirecting…";
                if (s === "cancelled") return "Order cancelled.";
                if (s === "refunded") return "Refund processed.";
                return "Updating…";
              })()}
            </p>

            <div className="mt-4 flex items-center gap-2">
              {(() => {
                const done = ["delivered"].includes((liveStatus || "").toLowerCase());
                return (
                  <>
                    <div className={`h-2 rounded-full flex-1 ${done ? "bg-emerald-500" : "bg-neutral-200"}`} />
                    <Loader2 className={`animate-spin ${done ? "text-emerald-600" : "text-neutral-600"}`} size={16} />
                  </>
                );
              })()}
            </div>

            <div className="mt-4 text-right">
              <button
                onClick={() => { setLiveOrderId(null); setLiveStatus(null); navigate("/account/orders"); }}
                className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium hover:bg-neutral-50"
              >
                View orders
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
