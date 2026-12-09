import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatBDT } from '../../utils/format';

export function CartDrawer() {
  const navigate = useNavigate();
  const { items, subtotal, drawerOpen, setDrawerOpen, updateQuantity, removeFromCart } = useCart();

  if (!drawerOpen) return null;

  const freeShippingThreshold = 50000;
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#111827]/45 backdrop-blur-xs"
        onClick={() => setDrawerOpen(false)}
      />
      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl animate-slide-in-right">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#0062FF]" />
            <h2 className="text-base font-extrabold text-[#111827]">
              Shopping Cart ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close cart"
            className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        <div className="border-b border-zinc-100 bg-[#F7F8FA] px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-700 mb-1.5">
            <Truck className="h-4 w-4 text-[#0062FF] shrink-0" />
            {remainingForFree === 0 ? (
              <span className="text-emerald-700 font-semibold">
                Free Nationwide Delivery unlocked!
              </span>
            ) : (
              <span>
                Add <strong className="font-mono text-[#111827]">{formatBDT(remainingForFree)}</strong>{' '}
                for Free Delivery
              </span>
            )}
          </div>
          <div className="h-1.5 w-full rounded-full bg-zinc-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0062FF] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto nx-scroll p-5 space-y-3.5">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F7F8FA] text-zinc-400">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="text-sm font-bold text-[#111827]">Your cart is empty</p>
              <p className="mt-1 text-xs text-zinc-500 max-w-xs">
                Explore laptops, custom PCs, displays, and accessories to get started.
              </p>
              <Link
                to="/products"
                onClick={() => setDrawerOpen(false)}
                className="mt-4 rounded-full bg-[#0062FF] px-5 py-2 text-xs font-bold text-white hover:bg-[#004ED6]"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-3.5 rounded-2xl border border-zinc-200/80 p-3 bg-white"
              >
                <Link
                  to={`/product/${item.slug}`}
                  onClick={() => setDrawerOpen(false)}
                  className="h-18 w-18 rounded-xl bg-[#F7F8FA] p-2 shrink-0 flex items-center justify-center"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-contain"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    className="text-xs font-bold text-[#111827] hover:text-[#0062FF] line-clamp-2"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-sm font-extrabold text-[#111827] font-mono">
                    {formatBDT(item.unitPrice)}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-zinc-200 bg-[#F7F8FA]">
                      <button
                        type="button"
                        onClick={() =>
                          item.quantity > 1
                            ? updateQuantity(item.productId, item.quantity - 1)
                            : removeFromCart(item.productId)
                        }
                        aria-label="Decrease quantity"
                        className="px-2.5 py-1 text-zinc-600 hover:text-[#0062FF] cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-[#111827]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.stock}
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="px-2.5 py-1 text-zinc-600 hover:text-[#0062FF] disabled:opacity-30 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      aria-label="Remove item"
                      className="rounded-full p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-zinc-200 bg-[#F7F8FA] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-600">Subtotal</span>
              <span className="text-lg font-extrabold text-[#111827] font-mono">
                {formatBDT(subtotal)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/cart');
                }}
                className="rounded-full border border-zinc-300 bg-white px-4 py-2.5 text-xs font-bold text-[#111827] hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                View Full Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0062FF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#004ED6] transition-colors cursor-pointer"
              >
                <span>Checkout</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
