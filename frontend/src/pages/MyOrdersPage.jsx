// src/pages/MyOrdersPage.jsx — Orders list with realtime updates (DB-aligned)
import { useEffect, useMemo, useRef, useState } from "react";
import { Header, RegionBanner, Footer } from "./Homepage";
import { useAuth } from "../hooks/useAuth";
import { useCurrency } from "../hooks/useCurrency";
import { useRegion } from "../hooks/useRegion";
import { supabase } from "../lib/supabase";
import { formatFromINR } from "../utils/money";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Clock,
  Package,
  RefreshCw,
  Search,
  Truck,
  XCircle,
  Copy,
} from "lucide-react";

function Money({ inr, currency, rates, className = "" }) {
  return <span className={className}>{formatFromINR(Number(inr || 0), currency, rates)}</span>;
}

// DB status → UI meta
const STATUS_META = {
  pending_payment: { label: "Pending Payment", tone: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock },
  processing: { label: "Processing", tone: "bg-sky-50 text-sky-700 border-sky-200", icon: RefreshCw },
  packed: { label: "Packed", tone: "bg-indigo-50 text-indigo-700 border-indigo-200", icon: BadgeCheck },
  shipped: { label: "Shipped", tone: "bg-blue-50 text-blue-700 border-blue-200", icon: Truck },
  out_for_delivery: { label: "Out for Delivery", tone: "bg-purple-50 text-purple-700 border-purple-200", icon: Truck },
  delivered: { label: "Delivered", tone: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: Truck },
  cancelled: { label: "Cancelled", tone: "bg-rose-50 text-rose-700 border-rose-200", icon: XCircle },
  refunded: { label: "Refunded", tone: "bg-rose-50 text-rose-700 border-rose-200", icon: XCircle },
};

const FILTERS = [
  "all",
  "pending_payment",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "refunded",
];

export default function MyOrdersPage() {
  const { currency, rates, setCurrency } = useCurrency();
  const { region } = useRegion();
  const { user } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const channelRef = useRef(null);

  async function fetchOrders() {
    if (!user) return;
    setLoading(true);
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
        currency_snapshot,
        customer_name,
        email,
        phone,
        shipping_address,
        shipping_city,
        shipping_state,
        shipping_pincode,
        payment_method,
        payment_status,
        status,
        created_at,
        order_items(
          product_id,
          product_name,
          main_image_url,
          qty
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error) setOrders(data || []);
    setLoading(false);
  }

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // realtime subscribe to user's orders
  useEffect(() => {
    if (!user) return;
    if (channelRef.current) supabase.removeChannel(channelRef.current);

    const ch = supabase
      .channel(`orders-user-${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders", filter: `user_id=eq.${user.id}` },
        () => fetchOrders()
      )
      .subscribe();

    channelRef.current = ch;
    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const filtered = useMemo(() => {
    if (filter === "all") return orders;
    return orders.filter((o) => (o.status || "").toLowerCase() === filter);
  }, [orders, filter]);

  const Filters = () => (
    <div className="flex flex-wrap gap-2">
      {FILTERS.map((f) => (
        <button
          key={f}
          onClick={() => setFilter(f)}
          className={`px-3 py-1.5 rounded-full border text-sm transition ${
            filter === f ? "bg-black text-white border-black" : "bg-white border-black/10 hover:bg-neutral-50"
          }`}
        >
          {f === "all" ? "All" : f.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
        </button>
      ))}
    </div>
  );

  const Empty = () => (
    <div className="text-center py-14 border rounded-2xl bg-white">
      <div className="mx-auto w-12 h-12 grid place-items-center rounded-full bg-black text-white">
        <Package size={20} />
      </div>
      <h3 className="mt-3 text-lg font-semibold">No orders yet</h3>
      <p className="text-neutral-600 text-sm">When you place an order, it will show up here.</p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 mt-4 rounded-full bg-black text-white px-4 py-2 text-sm hover:bg-neutral-800"
      >
        Start shopping
      </Link>
    </div>
  );

  const Skeleton = () => (
    <div className="animate-pulse grid gap-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-black/10 bg-white p-4">
          <div className="h-5 w-40 bg-neutral-200 rounded" />
          <div className="mt-3 h-24 bg-neutral-100 rounded" />
        </div>
      ))}
    </div>
  );

  const dtfList = useMemo(
    () =>
      new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      }),
    []
  );

  // ---- helpers for item preview ----
  function toArraySafe(maybeJson) {
    if (Array.isArray(maybeJson)) return maybeJson;
    if (typeof maybeJson === "string") {
      try {
        const parsed = JSON.parse(maybeJson);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  }

  // Prefer order_items (has name & image). Fall back to orders.items snapshot.
  function normalizeItems(orderRow) {
    const oi = Array.isArray(orderRow.order_items) ? orderRow.order_items : [];
    if (oi.length) {
      return oi.map((it) => ({
        name: it.product_name || (it.product_id ? `Item ${it.product_id}` : "Item"),
        image: it.main_image_url || "",
        qty: Number(it.qty || 1),
      }));
    }
    const arr = toArraySafe(orderRow.items);
    return arr.map((it) => ({
      name: it.name || it.product_name || (it.product_id ? `Item ${it.product_id}` : "Item"),
      image: it.image || it.main_image_url || "",
      qty: Number(it.qty || 1),
    }));
  }

  function shippingLabel(o) {
    const addr = (o.shipping_address || "").trim();
    if (addr) return addr;
    const parts = [o.shipping_city, o.shipping_state, o.shipping_pincode].filter(Boolean);
    return parts.length ? parts.join(", ") : "Shipping details pending";
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Header region={region} currency={currency} setCurrency={setCurrency} />
      <RegionBanner region={region} />

      <main className="max-w-5xl mx-auto p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h1 className="text-2xl md:text-3xl font-semibold">My Orders</h1>
          <div className="hidden md:flex items-center gap-2 text-sm text-neutral-600">
            <Search size={16} />
            <span>{orders.length} total</span>
          </div>
        </div>

        <div className="mb-4">
          <Filters />
        </div>

        {loading ? (
          <Skeleton />
        ) : filtered.length === 0 ? (
          <Empty />
        ) : (
          <div className="grid gap-3">
            {filtered.map((o) => {
              const key = (o.status || "pending_payment").toLowerCase();
              const meta = STATUS_META[key] || STATUS_META.pending_payment;
              const Icon = meta.icon || Clock;

              const list = normalizeItems(o);
              const lineCount = list.length;
              const firstTwo = list.slice(0, 2);

              return (
                <article key={o.id} className="rounded-2xl border border-black/10 bg-white p-4 md:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm text-neutral-600">{o.order_no ? "Order No" : "Order ID"}</div>
                      <div className="mt-1 inline-flex items-center gap-2">
                        <code className="font-mono text-sm bg-neutral-100 border border-black/10 rounded px-2 py-1 break-all">
                          {o.order_no || o.id}
                        </code>
                        <button
                          onClick={() => navigator.clipboard.writeText(o.order_no || o.id)}
                          className="text-xs text-neutral-600 hover:text-neutral-900 inline-flex items-center gap-1"
                          title="Copy"
                          aria-label="Copy"
                          type="button"
                        >
                          <Copy size={14} /> Copy
                        </button>
                      </div>
                      {o.order_no && (
                        <div className="mt-1 text-[11px] text-neutral-500 break-all">
                          <span className="mr-1">ID:</span>
                          {o.id}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${meta.tone}`}>
                        <Icon size={14} /> {meta.label}
                      </span>
                      <div className="text-sm text-neutral-600">
                        {o.created_at ? dtfList.format(new Date(o.created_at)) : "—"}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-[auto_1fr_auto] gap-3 items-center">
                    {/* Thumbs */}
                    <div className="flex -space-x-2">
                      {firstTwo.map((it, i) =>
                        it.image ? (
                          <img
                            key={i}
                            src={it.image}
                            alt={it.name || "Item"}
                            className="w-12 h-12 rounded-lg object-cover border border-black/10 bg-white"
                            loading="lazy"
                          />
                        ) : (
                          <div key={i} className="w-12 h-12 rounded-lg border border-black/10 bg-neutral-50" />
                        )
                      )}
                      {lineCount > 2 && (
                        <div className="w-12 h-12 grid place-items-center rounded-lg border border-black/10 bg-neutral-50 text-xs text-neutral-600">
                          +{lineCount - 2}
                        </div>
                      )}
                    </div>

                    {/* Items text */}
                    <div className="text-sm text-neutral-700 min-w-0">
                      {lineCount === 0 ? (
                        <span>No items</span>
                      ) : (
                        <span className="truncate block">
                          {firstTwo.map((it) => `${it.name || "Item"} × ${it.qty ?? 1}`).join(", ")}
                          {lineCount > 2 ? `, +${lineCount - 2} more` : ""}
                        </span>
                      )}
                    </div>

                    {/* Total */}
                    <div className="text-right">
                      <div className="text-sm text-neutral-600">Total</div>
                      <div className="text-lg font-semibold">
                        <Money inr={o.total_inr} currency={currency} rates={rates} />
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="mt-3 flex items-center justify-between text-sm text-neutral-600">
                    <div className="inline-flex items-center gap-2">
                      <Truck size={14} /> {`Ships to: ${shippingLabel(o)}`}
                    </div>
                    <Link
                      to={`/orders/${o.id}`}
                      className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1.5 hover:bg-neutral-50"
                    >
                      View details
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
