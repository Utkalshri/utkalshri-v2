//src/lib/api/discount.js
import { supabase } from "../supabase"; // your existing client

export async function validateDiscount({ userId, cartId, couponCode = null, paymentMethod = null }) {
  const { data, error } = await supabase.rpc("fn_validate_discount", {
    p_user: userId,
    p_cart_id: cartId,
    p_coupon_code: couponCode,
    p_payment_method: paymentMethod,
  });
  if (error) throw error;
  return data; // { ok, reason?, kind, coupon_id?, discount_inr, cart_total_inr, policy? }
}

export async function checkoutRPC({ userId, cartId, paymentMethod, couponCode = null, customer = null }) {
  const { data, error } = await supabase.rpc("fn_checkout", {
    p_user: userId,
    p_cart_id: cartId,
    p_payment_method: paymentMethod, // 'PREPAID' | 'COD'
    p_coupon_code: couponCode,
    // p_use_wallet: !!useWallet,
    // p_use_wallet: false,
    p_customer_json: customer || null,

  });
  if (error) throw error;
  return data; // { ok, reason?, order_id?, subtotal_inr, discount_inr, wallet_used_inr, total_payable_inr, discount_kind }
}

export async function attachReferral({ userId, code }) {
  const { data, error } = await supabase.rpc("fn_attach_referral", {
    p_referred_user: userId,
    p_ref_code: code,
  });
  if (error) throw error;
  return data; // { ok, reason? }
}
