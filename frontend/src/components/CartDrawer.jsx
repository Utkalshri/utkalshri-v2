// src/components/CartDrawer.jsx — Premium / Elegant Drawer with currency conversion
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import { useCurrency } from "../hooks/useCurrency";
import { formatFromINR } from "../utils/money";
import { X, ShoppingBag, Minus, Plus, Trash2, ShieldCheck, ArrowRight } from "lucide-react";

export default function CartDrawer() {
  const { isOpen, setIsOpen, cart, removeFromCart, updateQty } = useCart();
  const { currency, rates } = useCurrency();
  const navigate = useNavigate();

  const subtotalINR = cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);

  const Price = ({ inr, className = "" }) => (
    <span className={className}>{formatFromINR(Number(inr || 0), currency, rates)}</span>
  );

  const close = () => setIsOpen(false);

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={close}
        aria-hidden
      />

      {/* Drawer */}
      <aside
        className={`fixed right-0 top-0 z-99 h-full w-[min(420px,100vw)] transform bg-white shadow-2xl transition-transform duration-300 will-change-transform flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-label="Shopping cart"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-black/10">
          <div className="flex items-center gap-2">
            <div className="size-8 grid place-items-center rounded-lg bg-neutral-100 border border-black/10">
              <ShoppingBag size={16} />
            </div>
            <h2 className="text-base font-semibold">My Cart</h2>
            {cart.length > 0 && (
              <span className="ml-1 text-xs px-1.5 py-0.5 rounded-full bg-neutral-100 border border-black/10">{cart.length}</span>
            )}
          </div>
          <button onClick={close} className="p-2 rounded-full hover:bg-neutral-100" aria-label="Close cart">
            <X size={18} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center py-10 text-sm text-neutral-600">
              Your cart is empty.
            </div>
          ) : (
            cart.map((item) => {
              const lineINR = Number(item.price || 0) * Number(item.qty || 0);
              return (
                <div key={item.id} className="flex gap-3 p-3 rounded-xl border border-black/10 bg-white shadow-sm">
                  <div className="w-20 h-24 shrink-0 rounded-lg overflow-hidden border border-black/10 bg-neutral-100">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-neutral-400">—</div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium leading-snug line-clamp-2">{item.name}</h3>
                        <div className="mt-0.5 text-[13px] text-neutral-700">
                          <Price inr={item.price} />
                        </div>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 rounded-full border border-black/10 text-red-600 hover:bg-red-50"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      {/* Qty stepper */}
                      <div className="inline-flex items-center rounded-full border border-black/10 overflow-hidden">
                        <button
                          onClick={() => updateQty(item.id, Math.max(1, Number(item.qty || 1) - 1))}
                          className="px-3 py-1.5 hover:bg-neutral-50"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <div className="px-2.5 py-1 text-sm font-medium min-w-[2rem] text-center">{item.qty}</div>
                        <button
                          onClick={() => updateQty(item.id, Number(item.qty || 0) + 1)}
                          className="px-3 py-1.5 hover:bg-neutral-50"
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      {/* Line total */}
                      <div className="text-right text-sm font-semibold">
                        <Price inr={lineINR} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-black/10">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <Price inr={subtotalINR} />
          </div>
          <div className="mt-1 text-[11px] text-neutral-500 flex items-center gap-1">
            <ShieldCheck size={12} /> Taxes & shipping calculated at checkout
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              to="/cart"
              onClick={close}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white py-2.5 text-sm font-medium hover:bg-neutral-50"
            >
              View Cart
            </Link>
            <button
              onClick={() => {
                close();
                navigate('/checkout');
              }}
              className="inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-medium text-black shadow-sm hover:shadow transition active:scale-[0.99]"
              style={{ background: 'linear-gradient(90deg,#E1C699,#C19A6B)' }}
              disabled={cart.length === 0}
            >
              Checkout <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
