// src/lib/orders.js
import { supabase } from "./supabase";

// Keep BIGINT product ids as Number; UUID as string
function coerceProductId(id) {
  if (typeof id === "string") {
    const s = id.trim();
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) return s;
    const n = Number(s);
    return Number.isFinite(n) ? n : s;
  }
  if (typeof id === "number") return id;
  const n = Number(id);
  return Number.isFinite(n) ? n : String(id ?? "");
}

export async function createOrderRPC({ customer, items, payment }) {
  const p_customer = {
    name: customer?.name || "",
    email: customer?.email || "",
    phone: customer?.phone || "",
    address: customer?.address || "",
    city: customer?.city || "",
    state: customer?.state || "",
    pincode: customer?.pincode || "",
    notes: customer?.notes || "",
    shipping_inr: Number(customer?.shipping_inr || 0),
    discount_inr: Number(customer?.discount_inr || 0),
  };

  const p_items = (items || []).map(it => ({
    product_id: coerceProductId(it.id),
    qty: Math.max(1, Number(it.qty || 1)),
  }));

  const p_payment = payment === "cod" ? "cod" : "prepaid";

  const { data, error } = await supabase.rpc("create_order_v2", {
    p_customer,
    p_items,
    p_payment,
  });
  if (error) throw error;

  const row = Array.isArray(data) ? data[0] : data;
  return {
    order_id: row?.order_id,
    order_no: row?.order_no,
    amount_inr: row?.amount_inr,
    status: row?.status,
  };
}
