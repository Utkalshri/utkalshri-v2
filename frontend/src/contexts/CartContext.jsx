// CartContext.jsx — cart + wishlist + discount codes (coupon/referral) + payment method
/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../hooks/useAuth";

// RPC helpers — must exist at: src/lib/api/discounts.js
//  validateDiscount({ userId, cartId, couponCode, paymentMethod })
//  checkoutRPC({ userId, cartId, paymentMethod, couponCode, useWallet })
import { validateDiscount, checkoutRPC } from "../lib/api/discounts";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useAuth();

  // ---------------------------
  // State
  // ---------------------------
  const [cart, setCart] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [buyNowItem, setBuyNowItem] = useState(null);

  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [pendingWish, setPendingWish] = useState({}); // { [productId]: true }

  // discounts / payment
  const [couponCode, setCouponCode] = useState(null);
  const [discount, setDiscount] = useState({ kind: "NONE", amount: 0 }); // NONE | COUPON | REFERRAL
  const [cartTotalServer, setCartTotalServer] = useState(0);
  const [validationReason, setValidationReason] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("PREPAID"); // 'PREPAID' | 'COD'
  const [useWallet, setUseWallet] = useState(false); // ignored by backend; kept for UI compatibility
  const validateTimer = useRef(null);

  // realtime channels
  const cartChannelRef = useRef(null);
  const wishlistChannelRef = useRef(null);

  // ---------------------------
  // Utilities (safe localStorage)
  // ---------------------------
  const hasWindow = typeof window !== "undefined";
  const readGuestCart = () => {
    if (!hasWindow) return [];
    try {
      return JSON.parse(localStorage.getItem("guestCart") || "[]") || [];
    } catch {
      return [];
    }
  };
  const writeGuestCart = (items) => {
    if (!hasWindow) return;
    try {
      localStorage.setItem("guestCart", JSON.stringify(items));
    } catch (err) {
      console.log(err);
    }
  };
  const clearGuestCart = () => {
    if (!hasWindow) return;
    try {
      localStorage.removeItem("guestCart");
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------------------
  // Load guest cart (unauthenticated)
  // ---------------------------
  useEffect(() => {
    if (!user) {
      const items = readGuestCart();
      setCart(items);
      setDiscount({ kind: "NONE", amount: 0 });
      setCartTotalServer(
        items.reduce(
          (sum, it) => sum + Number(it.price || 0) * Number(it.qty || 0),
          0
        )
      );
    }
  }, [user]);

  // ---------------------------
  // Cleanup on unmount
  // ---------------------------
  useEffect(() => {
    return () => {
      if (cartChannelRef.current)
        supabase.removeChannel(cartChannelRef.current);
      if (wishlistChannelRef.current)
        supabase.removeChannel(wishlistChannelRef.current);
      cartChannelRef.current = null;
      wishlistChannelRef.current = null;
    };
  }, []);

  // ---------------------------
  // On login: merge guest cart -> server, prime, realtime, initial validate
  // ---------------------------
  useEffect(() => {
    const initForUser = async () => {
      if (!user) return;

      await mergeGuestCartIntoSupabase();
      await Promise.all([primeCartFromSupabase(), primeWishlistFromSupabase()]);

      setupRealtimeCartSync();
      setupRealtimeWishlistSync();

      scheduleValidate();
    };

    initForUser();

    return () => {
      if (cartChannelRef.current)
        supabase.removeChannel(cartChannelRef.current);
      if (wishlistChannelRef.current)
        supabase.removeChannel(wishlistChannelRef.current);
      cartChannelRef.current = null;
      wishlistChannelRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // ---------------------------
  // Initial primers
  // ---------------------------
  const primeCartFromSupabase = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("cart")
      .select("product_id, qty, product")
      .eq("user_id", user.id);

    if (!error && data) {
      const mapped = data.map((row) => ({
        id: String(row.product_id),
        ...(row.product || {}),
        price: Number(row?.product?.price ?? 0),
        qty: Number(row.qty || 0),
      }));
      setCart(mapped);
    }
  };

  const primeWishlistFromSupabase = async () => {
    if (!user) return;
    setWishlistLoading(true);
    const { data, error } = await supabase
      .from("wishlist")
      .select("product_id, product")
      .eq("user_id", user.id);

    if (!error && data)
      setWishlist(data.map((row) => row.product).filter(Boolean));
    setWishlistLoading(false);
  };

  // ---------------------------
  // Realtime subscriptions
  // ---------------------------
  const setupRealtimeCartSync = () => {
    if (!user || cartChannelRef.current) return;

    cartChannelRef.current = supabase
      .channel(`cart-changes-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "cart",
          filter: `user_id=eq.${user.id}`,
        },
        async () => {
          await primeCartFromSupabase();
          scheduleValidate();
        }
      )
      .subscribe();
  };

  const setupRealtimeWishlistSync = () => {
    if (!user || wishlistChannelRef.current) return;

    wishlistChannelRef.current = supabase
      .channel(`wishlist-changes-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "wishlist",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const key = String(
            payload.new?.product_id ?? payload.old?.product_id
          );
          if (
            payload.eventType === "INSERT" ||
            payload.eventType === "UPDATE"
          ) {
            const prod = payload.new?.product;
            if (!prod) return;
            setWishlist((prev) => {
              const exists = prev.some((p) => String(p.id) === key);
              return exists
                ? prev.map((p) => (String(p.id) === key ? prod : p))
                : [...prev, prod];
            });
          } else if (payload.eventType === "DELETE") {
            setWishlist((prev) => prev.filter((p) => String(p.id) !== key));
          }
        }
      )
      .subscribe();
  };

  // ---------------------------
  // Merge guest cart into Supabase on login
  // ---------------------------
  const mergeGuestCartIntoSupabase = async () => {
    if (!user) return;

    const guestCart = readGuestCart();

    const { data: existing, error } = await supabase
      .from("cart")
      .select("product_id, qty, product")
      .eq("user_id", user.id);

    if (error) {
      console.error("Error fetching Supabase cart:", error.message);
      return;
    }

    const mergedMap = new Map();

    for (const row of existing || []) {
      const key = String(row.product_id);
      mergedMap.set(key, {
        id: key,
        ...(row.product || {}),
        price: Number(row?.product?.price ?? 0),
        qty: Number(row.qty || 0),
      });
    }

    for (const g of guestCart) {
      const key = String(g.id);
      const prev = mergedMap.get(key);
      if (prev) {
        mergedMap.set(key, {
          ...prev,
          price: Number(prev.price ?? g.price ?? g.priceINR ?? 0),
          qty: Number(prev.qty || 0) + Number(g.qty || 1),
        });
      } else {
        mergedMap.set(key, {
          id: key,
          name: g.name,
          image: g.image ?? null,
          price: Number(g.price ?? g.priceINR ?? 0),
          qty: Number(g.qty || 1),
        });
      }
    }

    const merged = Array.from(mergedMap.values());

    for (const item of merged) {
      const payload = {
        user_id: user.id,
        product_id: String(item.id),
        product: {
          id: String(item.id),
          name: item.name,
          price: Number(item.price ?? 0),
          image: item.image ?? null,
        },
        qty: Number(item.qty || 1),
      };

      await supabase.from("cart").upsert(payload, {
        onConflict: ["user_id", "product_id"],
        ignoreDuplicates: false,
        returning: "minimal",
      });
    }

    setCart(merged);
    clearGuestCart();
    scheduleValidate();
  };

  // ---------------------------
  // Ensure server cart matches local before RPCs (fixes EMPTY_CART)
  // ---------------------------
  // const ensureServerCartSnapshot = async () => {
  //   if (!user) return false;

  //   // Fetch server rows
  //   const { data: serverRows, error: serverErr } = await supabase
  //     .from("cart")
  //     .select("product_id, qty")
  //     .eq("user_id", user.id);

  //   if (serverErr) {
  //     console.error("ensureServerCartSnapshot: fetch error", serverErr.message);
  //     // continue — we’ll still try to upsert local rows
  //   }

  //   // Build sets
  //   const localIds = new Set((cart || []).map((i) => String(i.id)));
  //   const serverIds = new Set((serverRows || []).map((r) => String(r.product_id)));

  //   // Delete server rows not present locally (keeps single source of truth = UI)
  //   const idsToDelete = [...serverIds].filter((id) => !localIds.has(id));
  //   if (idsToDelete.length) {
  //     await supabase
  //       .from("cart")
  //       .delete()
  //       .eq("user_id", user.id)
  //       .in("product_id", idsToDelete);
  //   }

  //   // Upsert all local rows (idempotent)
  //   const rows = (cart || []).map((it) => ({
  //     user_id: user.id,
  //     product_id: String(it.id),
  //     qty: Math.max(1, Number(it.qty || 1)),
  //     product: {
  //       id: String(it.id),
  //       name: it.name || "Unknown Product",
  //       slug: it.slug || null,
  //       main_image_url: it.main_image_url || it.image || null,
  //       price: Number(it.price ?? it.priceINR ?? 0),
  //     },
  //   }));

  //   if (!rows.length) return false;

  //   const { error: upsertErr } = await supabase
  //     .from("cart")
  //     .upsert(rows, { onConflict: ["user_id", "product_id"], ignoreDuplicates: false, returning: "minimal" });

  //   if (upsertErr) throw upsertErr;
  //   return true;
  // };

  // Replace the whole helper with this version
  const ensureServerCartSnapshot = async () => {
    // if (!user) return false;
    if (!user?.id) return false;

    // If Buy-Now is active, we sync exactly that one item.
    const localItems = buyNowItem
      ? [{ ...buyNowItem, qty: Math.max(1, Number(buyNowItem.qty || 1)) }]
      : cart || [];

    // Nothing to sync
    if (!localItems.length) {
      // hard-delete any stray server rows to avoid stale ZERO-qty states
      await supabase.from("cart").delete().eq("user_id", user.id);
      return false;
    }

    // Map to server rows
    const rows = localItems.map((it) => ({
      user_id: user.id,
      product_id: String(it.id),
      qty: Math.max(1, Number(it.qty || 1)),
      product: {
        id: String(it.id),
        name: it.name || "Unknown Product",
        slug: it.slug || null,
        main_image_url: it.main_image_url || it.image || null,
        price: Number(it.price ?? it.priceINR ?? 0),
      },
    }));

    if (buyNowItem) {
      // Buy-Now: replace server cart with just this item
      await supabase.from("cart").delete().eq("user_id", user.id);
      const { error: upErr } = await supabase.from("cart").upsert(rows, {
        onConflict: ["user_id", "product_id"],
        ignoreDuplicates: false,
        returning: "minimal",
      });
      if (upErr) throw upErr;
      return true;
    }

    // Normal cart: delete extras not present locally, then upsert snapshot
    const { data: serverRows } = await supabase
      .from("cart")
      .select("product_id")
      .eq("user_id", user.id);

    const localIds = new Set(rows.map((r) => String(r.product_id)));
    const serverIds = new Set(
      (serverRows || []).map((r) => String(r.product_id))
    );
    const idsToDelete = [...serverIds].filter((id) => !localIds.has(id));
    if (idsToDelete.length) {
      await supabase
        .from("cart")
        .delete()
        .eq("user_id", user.id)
        .in("product_id", idsToDelete);
    }

    const { error } = await supabase.from("cart").upsert(rows, {
      onConflict: ["user_id", "product_id"],
      ignoreDuplicates: false,
      returning: "minimal",
    });
    if (error) throw error;
    return true;
  };

  // ---------------------------
  // CART ACTIONS
  // ---------------------------
  const addToCart = async (product) => {
    const cleanPrice = Number(product.price ?? product.priceINR ?? 0);
    const deltaQty = Number(product.qty || 1);

    if (!user) {
      setCart((prev) => {
        const existing = prev.find((p) => String(p.id) === String(product.id));
        let updated;
        if (existing) {
          updated = prev.map((p) =>
            String(p.id) === String(product.id)
              ? { ...p, qty: Number(p.qty) + deltaQty }
              : p
          );
        } else {
          updated = [
            ...prev,
            {
              ...product,
              id: String(product.id),
              price: cleanPrice,
              qty: deltaQty,
            },
          ];
        }
        writeGuestCart(updated);
        return updated;
      });
      setIsOpen(true);
      scheduleValidate();
      return;
    }

    const { data: existingRow } = await supabase
      .from("cart")
      .select("qty, product_id, product")
      .eq("user_id", user.id)
      .eq("product_id", String(product.id))
      .maybeSingle();

    const newQty = Number(existingRow?.qty || 0) + deltaQty;

    const payload = {
      user_id: user.id,
      product_id: String(product.id),
      product: {
        id: String(product.id),
        name: product.name,
        price: cleanPrice,
        image: product.image ?? null,
      },
      qty: newQty,
    };

    const { error } = await supabase.from("cart").upsert(payload, {
      onConflict: ["user_id", "product_id"],
      ignoreDuplicates: false,
      returning: "minimal",
    });

    if (!error) {
      setCart((prev) => {
        const exists = prev.find((p) => String(p.id) === String(product.id));
        if (exists) {
          return prev.map((p) =>
            String(p.id) === String(product.id)
              ? { ...p, qty: Number(p.qty) + deltaQty }
              : p
          );
        }
        return [
          ...prev,
          {
            ...product,
            id: String(product.id),
            price: cleanPrice,
            qty: deltaQty,
          },
        ];
      });
      scheduleValidate();
    }

    setIsOpen(true);
  };

  const removeFromCart = async (id) => {
    const key = String(id);
    if (!user) {
      const updated = cart.filter((p) => String(p.id) !== key);
      setCart(updated);
      writeGuestCart(updated);
      scheduleValidate();
      return;
    }

    await supabase
      .from("cart")
      .delete()
      .eq("user_id", user.id)
      .eq("product_id", key);
    setCart((prev) => prev.filter((p) => String(p.id) !== key));
    scheduleValidate();
  };

  const updateQty = async (id, qty) => {
    const key = String(id);
    const nextQty = Math.max(0, Number(qty || 0));

    if (!user) {
      const updated = cart
        .map((item) =>
          String(item.id) === key ? { ...item, qty: nextQty } : item
        )
        .filter((i) => i.qty > 0);
      setCart(updated);
      writeGuestCart(updated);
      scheduleValidate();
      return;
    }

    if (nextQty <= 0) {
      await removeFromCart(key);
      return;
    }

    await supabase
      .from("cart")
      .update({ qty: nextQty })
      .eq("user_id", user.id)
      .eq("product_id", key);

    setCart((prev) =>
      prev.map((item) =>
        String(item.id) === key ? { ...item, qty: nextQty } : item
      )
    );
    scheduleValidate();
  };

  const clearCart = async () => {
    if (!user) {
      setCart([]);
      clearGuestCart();
      scheduleValidate();
      return;
    }

    await supabase.from("cart").delete().eq("user_id", user.id);
    setCart([]);
    scheduleValidate();
  };

  // ---------------------------
  // WISHLIST ACTIONS
  // ---------------------------
  const addToWishlist = async (product) => {
    if (!user) return;

    const payload = {
      user_id: user.id,
      product_id: String(product.id),
      product: {
        id: String(product.id),
        name: product.name,
        price: Number(product.price ?? product.priceINR ?? 0),
        image: product.image ?? null,
      },
    };

    await supabase.from("wishlist").upsert(payload, {
      onConflict: ["user_id", "product_id"],
      ignoreDuplicates: false,
      returning: "minimal",
    });

    setWishlist((prev) => {
      const exists = prev.some((p) => String(p.id) === String(product.id));
      return exists ? prev : [...prev, payload.product];
    });
  };

  const removeFromWishlist = async (productId) => {
    if (!user) return;
    const key = String(productId);
    await supabase
      .from("wishlist")
      .delete()
      .eq("user_id", user.id)
      .eq("product_id", key);
    setWishlist((prev) => prev.filter((p) => String(p.id) !== key));
  };

  const toggleWishlist = async (product) => {
    if (!user) return;
    const key = String(product.id);
    if (pendingWish[key]) return;
    setPendingWish((p) => ({ ...p, [key]: true }));

    const wasIn = wishlist.some((p) => String(p.id) === key);

    setWishlist((prev) =>
      wasIn
        ? prev.filter((p) => String(p.id) !== key)
        : [
            ...prev,
            {
              id: key,
              name: product.name,
              price: Number(product.price ?? product.priceINR ?? 0),
              image: product.image ?? null,
            },
          ]
    );

    try {
      if (wasIn) {
        const { error } = await supabase
          .from("wishlist")
          .delete()
          .eq("user_id", user.id)
          .eq("product_id", key);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("wishlist").upsert(
          {
            user_id: user.id,
            product_id: key,
            product: {
              id: key,
              name: product.name,
              price: Number(product.price ?? product.priceINR ?? 0),
              image: product.image ?? null,
            },
          },
          {
            onConflict: ["user_id", "product_id"],
            ignoreDuplicates: false,
            returning: "minimal",
          }
        );
        if (error) throw error;
      }
    } catch (e) {
      setWishlist((prev) =>
        wasIn
          ? [
              ...prev,
              {
                id: key,
                name: product.name,
                price: Number(product.price ?? product.priceINR ?? 0),
                image: product.image ?? null,
              },
            ]
          : prev.filter((p) => String(p.id) !== key)
      );
      console.error("Wishlist toggle failed:", e?.message || e);
    } finally {
      setPendingWish((p) => {
        const { [key]: _drop, ...rest } = p;
        return rest;
      });
    }
  };

  const clearWishlist = async () => {
    if (!user) return;
    await supabase.from("wishlist").delete().eq("user_id", user.id);
    setWishlist([]);
  };

  // ---------------------------
  // Discount / Payment helpers
  // ---------------------------
  async function runValidate() {
    try {
      // Guests: no server discounts, just mirror client subtotal
      if (!user?.id) {
        setDiscount({ kind: "NONE", amount: 0 });
        setCartTotalServer(subtotal);
        setValidationReason(null);
        return;
      }

      // Count local items (cart or buy-now) for sanity
      const localItemCount =
        (buyNowItem ? 1 : 0) +
        (buyNowItem
          ? 0
          : cart?.reduce((n, i) => n + (Number(i.qty) > 0 ? 1 : 0), 0) || 0);

      // 1) Always sync server cart snapshot first
      await ensureServerCartSnapshot();

      // 2) Validate
      let res = await validateDiscount({
        userId: user.id,
        cartId: user.id,
        couponCode,
        paymentMethod,
      });

      // 3) If the server *still* thinks the cart is empty but we have local items,
      //    retry once after a tiny delay (handles eventual consistency / race)
      if (!res?.ok && res?.reason === "EMPTY_CART" && localItemCount > 0) {
        await new Promise((r) => setTimeout(r, 150));
        await ensureServerCartSnapshot();
        res = await validateDiscount({
          userId: user.id,
          cartId: user.id,
          couponCode,
          paymentMethod,
        });
      }

      if (!res?.ok) {
        // Hide EMPTY_CART if we do have items locally (don’t confuse the user)
        const reason =
          res?.reason === "EMPTY_CART" && localItemCount > 0
            ? null
            : res?.reason;
        setDiscount({ kind: "NONE", amount: 0 });
        setCartTotalServer(res?.cart_total_inr ?? subtotal);
        setValidationReason(reason);
        return;
      }

      setDiscount({ kind: res.kind, amount: res.discount_inr || 0 });
      setCartTotalServer(res.cart_total_inr || subtotal);
      setValidationReason(null);
    } catch (e) {
      setValidationReason(e.message || "VALIDATION_ERROR");
      setCartTotalServer(subtotal);
    }
  }

  function scheduleValidate() {
    if (validateTimer.current) clearTimeout(validateTimer.current);
    validateTimer.current = setTimeout(runValidate, 350);
  }

  useEffect(() => {
    scheduleValidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(cart), couponCode, paymentMethod, useWallet]);

  // ---------------------------
  // Derived values
  // ---------------------------
  const { subtotal, totalItems, cartCount } = useMemo(() => {
    const subtotalVal = cart.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0),
      0
    );
    const itemsVal = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
    return {
      subtotal: Number(Number(subtotalVal).toFixed(2)),
      totalItems: itemsVal,
      cartCount: itemsVal,
    };
  }, [cart]);

  // ---------------------------
  // Discount / Checkout actions
  // ---------------------------
  function applyCoupon(code) {
    setCouponCode((code || "").trim().toUpperCase());
    scheduleValidate();
  }

  function removeCoupon() {
    setCouponCode(null);
    scheduleValidate();
  }

  function setPayMethod(m) {
    setPaymentMethod(m);
    if (m === "COD") setUseWallet(false); // policy: no wallet on COD (backend ignores wallet anyway)
    scheduleValidate();
  }

  function toggleWallet(v) {
    setUseWallet(!!v);
    scheduleValidate();
  }

  async function placeOrder(customer) {
    if (!user?.id) throw new Error("Please sign in to place order.");

    // make sure server has exactly what the UI shows (cart or buy-now)
    await ensureServerCartSnapshot();

    const res = await checkoutRPC({
      userId: user.id,
      cartId: user.id,
      paymentMethod,
      couponCode,
      useWallet,
      customer,
    });

    if (!res?.ok) throw new Error(res?.reason || "CHECKOUT_FAILED");

    // Optimistically clear local cart (server also clears in fn_checkout)
    setCart([]);
    try {
      await supabase.from("cart").delete().eq("user_id", user.id);
    } catch (err) {
      console.log(err);
    }

    if (buyNowItem) setBuyNowItem(null);
    return res;
  }

  // ---------------------------
  // Provider
  // ---------------------------
  const value = useMemo(() => {
    // Hide the EMPTY_CART message if UI actually has an item (cart or buy-now)
    const maskedReason =
      validationReason === "EMPTY_CART" &&
      (Boolean(buyNowItem) || (cart?.length ?? 0) > 0)
        ? null
        : validationReason;

    return {
      // cart
      cart,
      cartCount,
      subtotal,
      totalItems,
      addToCart,
      removeFromCart,
      updateQty,
      isOpen,
      setIsOpen,
      clearCart,
      buyNowItem,
      setBuyNowItem,

      // wishlist
      wishlist,
      wishlistCount: wishlist.length,
      wishlistLoading,
      pendingWish,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      clearWishlist,

      // discounts / payment / checkout
      couponCode,
      applyCoupon,
      removeCoupon,
      discount, // { kind, amount }
      cartTotalServer, // authoritative total from server after discount
      validationReason: maskedReason, // <-- use masked reason
      paymentMethod, // 'PREPAID' | 'COD'
      setPayMethod,
      useWallet,
      toggleWallet,

      // actions
      placeOrder,
    };
  }, [
    cart,
    cartCount,
    subtotal,
    totalItems,
    isOpen,
    buyNowItem,
    wishlist,
    wishlistLoading,
    pendingWish,
    couponCode,
    discount,
    cartTotalServer,
    validationReason,
    paymentMethod,
    useWallet,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
