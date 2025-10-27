import { useState } from "react";
import { useCart } from "../../hooks/useCart";
import { useAuth } from "../../hooks/useAuth";

export default function CouponBox({ paymentLabel = "Cash on Delivery" }) {
  const { user } = useAuth();
  const {
    couponCode,
    applyCoupon,      // MUST accept (code, paymentLabel)
    removeCoupon,
    validationReason, // string code from server (or null)
    discount          // object like { amount_inr } or { amount }
  } = useCart();

  const [input, setInput] = useState(couponCode || "");
  const [loading, setLoading] = useState(false);
  const [uiError, setUiError] = useState("");

  const code = (input || "").trim().toUpperCase();

  const onApply = async () => {
    setUiError("");
    if (!user) {
      setUiError("Please log in to apply a coupon.");
      return;
    }
    if (!code) return;
    if (loading) return;

    setLoading(true);
    try {
      // IMPORTANT: pass payment label so backend can enforce PREPAID/COD policy
      await applyCoupon(code, paymentLabel);
    } catch (e) {
      setUiError(e?.message || "Failed to apply coupon");
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onApply();
    }
  };

  const discountAmount =
    discount?.amount_inr ?? discount?.amount ?? 0;

  if (couponCode) {
    return (
      <div className="p-3 border rounded-lg flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-500">Applied code</div>
          <div className="font-semibold">
            {couponCode} {discountAmount ? `– ₹${Number(discountAmount).toFixed(2)} off` : ""}
          </div>
          {validationReason && (
            <div className="mt-1 text-xs text-red-600">{humanize(validationReason)}</div>
          )}
        </div>
        <button
          type="button"
          className="text-sm underline"
          onClick={removeCoupon}
        >
          Remove
        </button>
      </div>
    );
  }

  return (
    <div className="p-3 border rounded-lg">
      <label className="text-sm text-gray-600">Have a coupon?</label>
      <div className="mt-2 flex gap-2">
        <input
          className="flex-1 border rounded px-3 py-2"
          placeholder="Enter code"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button
          type="button"
          className="px-4 py-2 rounded bg-black text-white disabled:opacity-60"
          onClick={onApply}
          disabled={loading || !code}
        >
          {loading ? "Applying…" : "Apply"}
        </button>
      </div>

      {/* Show backend reason OR UI error */}
      {(validationReason || uiError) && (
        <div className="mt-2 text-xs text-red-600">
          {uiError || humanize(validationReason)}
        </div>
      )}

      {/* Subtle hint for COD/referral stacking */}
      <p className="mt-2 text-[11px] text-gray-500">
        Tip: Referral and coupon can’t be combined. Some offers apply only on prepaid.
      </p>
    </div>
  );
}

function humanize(code) {
  const map = {
    STACKING_NOT_ALLOWED: "Referral and coupon can’t be combined.",
    MIN_CART_NOT_MET: "Cart value does not meet minimum.",
    FIRST_ORDER_ONLY: "This coupon is only for first orders.",
    COUPON_NOT_FOUND_OR_INACTIVE: "Invalid or inactive coupon.",
    COUPON_NOT_STARTED: "This coupon is not active yet.",
    COUPON_EXPIRED: "This coupon has expired.",
    PER_USER_LIMIT_REACHED: "You’ve already used this coupon.",
    GLOBAL_LIMIT_REACHED: "This offer has reached its total limit.",
    REFERRAL_MIN_CART_NOT_MET: "Referral minimum cart not met.",
    REFERRAL_PREPAID_ONLY: "Referral discount applies only on prepaid.",
    REFERRAL_SETTINGS_MISSING: "Referral config is missing. Please try again later.",
  };
  return map[code] || code || "";
}
