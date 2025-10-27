// src/pages/OrderDetailsPage.jsx — DB-aligned order details with realtime updates
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Header, RegionBanner, Footer } from "./Homepage";
import { useCurrency } from "../hooks/useCurrency";
import { useRegion } from "../hooks/useRegion";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { supabase } from "../lib/supabase";
import { formatFromINR } from "../utils/money";
import {
  ArrowLeft, BadgeCheck, Clock, Package, ShoppingCart, Truck, XCircle, Copy,
} from "lucide-react";

function Money({ inr, currency, rates, className = "" }) {
  return <span className={className}>{formatFromINR(Number(inr || 0), currency, rates)}</span>;
}

// DB status → UI meta (aligned to orders.status)
const STATUS_META = {
  pending_payment: { label: "Pending Payment", tone: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock, step: 0 },
  processing:      { label: "Processing",      tone: "bg-sky-50 text-sky-700 border-sky-200",     icon: Package, step: 1 },
  packed:          { label: "Packed",          tone: "bg-indigo-50 text-indigo-700 border-indigo-200", icon: BadgeCheck, step: 2 },
  shipped:         { label: "Shipped",         tone: "bg-blue-50 text-blue-700 border-blue-200",  icon: Truck, step: 3 },
  out_for_delivery:{ label: "Out for Delivery",tone: "bg-purple-50 text-purple-700 border-purple-200", icon: Truck, step: 4 },
  delivered:       { label: "Delivered",       tone: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: Truck, step: 5 },
  cancelled:       { label: "Cancelled",       tone: "bg-rose-50 text-rose-700 border-rose-200",  icon: XCircle, step: 0 },
  refunded:        { label: "Refunded",        tone: "bg-rose-50 text-rose-700 border-rose-200",  icon: XCircle, step: 0 },
};

export default function OrderDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currency, rates, setCurrency } = useCurrency();
  const { region } = useRegion();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const channelRef = useRef(null);

  async function fetchOrder() {
    if (!user || !id) return { data: null, error: null };
    // Header + nested items in one go:
    const { data, error } = await supabase
      .from("orders")
      .select(`
        id,
        order_no,
        user_id,
        items,
        items_count,
        subtotal_inr,
        shipping_inr,
        discount_inr,
        total_inr,
        customer_name,
        email,
        phone,
        shipping_address,
        shipping_city,
        shipping_state,
        shipping_pincode,
        payment_status,
        status,
        created_at,
        order_items (
          product_id,
          product_name,
          main_image_url,
          unit_price_inr,
          qty,
          subtotal_inr
        )
      `)
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) return { data: null, error };
    return { data, error: null };
  }

  // Initial load
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user || !id) return;
      setLoading(true);
      setError("");
      const { data, error } = await fetchOrder();
      if (cancelled) return;
      if (error) {
        setError(error.message);
        setOrder(null);
      } else {
        setOrder(data || null);
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [id, user?.id]);

  // Realtime header updates (re-fetch to keep order_items fresh too)
  useEffect(() => {
    if (!user || !id) return;
    if (channelRef.current) supabase.removeChannel(channelRef.current);

    const ch = supabase
      .channel(`order-details-${id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders", filter: `id=eq.${id}` },
        async () => {
          const { data } = await fetchOrder(); // keeps items in sync
          if (data) setOrder(data);
        }
      )
      .subscribe();

    channelRef.current = ch;
    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    };
  }, [id, user?.id]);

  // Helpers
  const statusKey = (order?.status || "pending_payment").toLowerCase();
  const meta = STATUS_META[statusKey] || STATUS_META.pending_payment;
  const Icon = meta.icon || Clock;

  const toArraySafe = (v) => {
    if (Array.isArray(v)) return v;
    if (typeof v === "string") {
      try { const p = JSON.parse(v); return Array.isArray(p) ? p : []; } catch { return []; }
    }
    return [];
  };

  // Prefer order_items; fallback to orders.items snapshot
  const items = useMemo(() => {
    if (!order) return [];
    const oi = Array.isArray(order.order_items) ? order.order_items : [];
    if (oi.length) {
      return oi.map((it) => ({
        product_id: it.product_id ?? null,
        name: it.product_name || (it.product_id ? `Item ${it.product_id}` : "Item"),
        image: it.main_image_url || "",
        qty: Number(it.qty || 1),
        unit: Number(it.unit_price_inr || 0),
        line: Number(it.subtotal_inr || 0) || (Number(it.unit_price_inr || 0) * Number(it.qty || 1)),
      }));
    }
    return toArraySafe(order.items).map((it) => ({
      product_id: it.product_id ?? it.id ?? null,
      name: it.name || it.product_name || (it.product_id ? `Item ${it.product_id}` : "Item"),
      image: it.image || it.main_image_url || "",
      qty: Number(it.qty ?? it.quantity ?? 1),
      unit: Number(it.price ?? it.priceINR ?? 0),
      line: Number(it.price ?? it.priceINR ?? 0) * Number(it.qty ?? it.quantity ?? 1),
    }));
  }, [order]);

  // Totals
  const subtotalINR = typeof order?.subtotal_inr === "number"
    ? order.subtotal_inr
    : items.reduce((s, it) => s + Number(it.line || 0), 0);

  const shippingINR = Number(order?.shipping_inr || 0);
  const discountINR = Number(order?.discount_inr || 0);
  const totalINR = typeof order?.total_inr === "number"
    ? order.total_inr
    : subtotalINR + shippingINR - discountINR;

  const reorderAll = async () => {
    for (const it of items) {
      await addToCart({
        id: it.product_id,     // may be null for some snapshots; your cart can handle this if needed
        name: it.name,
        image: it.image,
        price: it.unit,
        qty: it.qty,
      });
    }
    navigate("/cart");
  };

  const dtfShort = useMemo(
    () => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Kolkata" }),
    []
  );

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Header region={region} currency={currency} setCurrency={setCurrency} />
      <RegionBanner region={region} />

      <main className="max-w-5xl mx-auto p-6">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900">
          <ArrowLeft size={16} /> Back
        </button>

        {!order && !loading && !error ? (
          <div className="mt-6 rounded-2xl border border-black/10 bg-white p-6">Order not found.</div>
        ) : loading ? (
          <div className="mt-6 rounded-2xl border border-black/10 bg-white p-6">
            <div className="animate-pulse space-y-3">
              <div className="h-6 w-48 bg-neutral-200 rounded" />
              <div className="h-4 w-72 bg-neutral-100 rounded" />
              <div className="h-40 bg-neutral-100 rounded" />
            </div>
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">{error}</div>
        ) : (
          <div className="grid gap-6">
            {/* Header card */}
            <section className="rounded-2xl border border-black/10 bg-white p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm text-neutral-600">{order.order_no ? "Order No" : "Order ID"}</div>
                  <div className="mt-1 inline-flex items-center gap-2">
                    <code className="font-mono text-base bg-neutral-100 border border-black/10 rounded px-2 py-1 break-all">
                      {order.order_no || order.id}
                    </code>
                    <button
                      onClick={() => navigator.clipboard.writeText(order.order_no || order.id)}
                      className="text-xs text-neutral-600 hover:text-neutral-900 inline-flex items-center gap-1"
                      title="Copy"
                      aria-label="Copy"
                      type="button"
                    >
                      <Copy size={14} /> Copy
                    </button>
                  </div>

                  <div className="text-sm text-neutral-600 mt-2">
                    Placed on {order?.created_at ? dtfShort.format(new Date(order.created_at)) : "—"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${STATUS_META[statusKey]?.tone || STATUS_META.pending_payment.tone}`}>
                    <Icon size={14} /> {STATUS_META[statusKey]?.label || STATUS_META.pending_payment.label}
                  </span>
                </div>
              </div>

              {/* Progress bar (5 steps) */}
              <div className="mt-4">
                <div className="h-2 w-full bg-neutral-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${Math.min(((STATUS_META[statusKey]?.step || 0) / 5) * 100, 100)}%` }}
                  />
                </div>
                <div className="mt-2 flex justify-between text-[11px] text-neutral-500">
                  <span>Pending</span>
                  <span>Processing</span>
                  <span>Packed</span>
                  <span>Shipped</span>
                  <span>Delivered</span>
                </div>
              </div>
            </section>

            {/* Items */}
            <section className="rounded-2xl border border-black/10 bg-white p-5">
              <h2 className="text-lg font-semibold mb-3">Items</h2>
              {items.length === 0 ? (
                <div className="text-sm text-neutral-600">No items.</div>
              ) : (
                <div className="divide-y">
                  {items.map((it, i) => (
                    <div key={i} className="flex items-center gap-3 py-3">
                      {it.image ? (
                        <img src={it.image} alt={it.name} className="w-16 h-16 rounded-lg object-cover border border-black/10" />
                      ) : (
                        <div className="w-16 h-16 rounded-lg border border-black/10 bg-neutral-50" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{it.name}</div>
                        <div className="text-xs text-neutral-600">Qty: {it.qty}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-neutral-600">Price</div>
                        <Money inr={it.line} currency={currency} rates={rates} className="font-semibold" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex justify-between items-center">
                <button
                  onClick={reorderAll}
                  className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm hover:bg-neutral-50"
                >
                  <ShoppingCart size={16} /> Re-order all
                </button>
                <Link to="/" className="text-sm underline">Shop more</Link>
              </div>
            </section>

            {/* Summary & address */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-black/10 bg-white p-5">
                <h3 className="text-lg font-semibold mb-3">Summary</h3>
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <Money inr={subtotalINR} currency={currency} rates={rates} />
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span>Shipping</span>
                  <span className="text-emerald-700 font-medium">
                    {shippingINR === 0 ? "Free" : <Money inr={shippingINR} currency={currency} rates={rates} />}
                  </span>
                </div>
                {discountINR > 0 && (
                  <div className="flex justify-between text-sm mt-1">
                    <span>Discount</span>
                    <span>-<Money inr={discountINR} currency={currency} rates={rates} /></span>
                  </div>
                )}
                <div className="flex justify-between items-baseline mt-3">
                  <span className="font-semibold">Total</span>
                  <div className="text-xl font-semibold">
                    <Money inr={totalINR} currency={currency} rates={rates} />
                  </div>
                </div>
                <div className="mt-3 text-sm text-neutral-600">
                  Payment: {(order.payment_status || "").toUpperCase() || "—"}
                </div>
              </div>

              <div className="rounded-2xl border border-black/10 bg-white p-5">
                <h3 className="text-lg font-semibold mb-3">Shipping</h3>
                {order.shipping_address ? (
                  <p className="text-sm text-neutral-700 whitespace-pre-wrap">{order.shipping_address}</p>
                ) : (
                  <p className="text-sm text-neutral-500">No shipping address on record.</p>
                )}
              </div>
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
