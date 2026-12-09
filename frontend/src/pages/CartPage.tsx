import { Link, useNavigate } from 'react-router-dom';
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { displayBrand, formatBDT } from '../utils/format';

export function CartPage() {
  const navigate = useNavigate();
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Breadcrumbs items={[{ label: 'Shopping Cart' }]} />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
          Your Shopping Cart
        </h1>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
          >
            Clear Entire Cart
          </button>
        )}
      </div>

      <div className="mt-6">
        {items.length === 0 ? (
          <EmptyState
            title="Your Shopping Cart is Empty"
            description="Looks like you haven't added any hardware yet. Discover laptops, PC builds, and accessories."
            actionLabel="Start Shopping"
            actionTo="/products"
            icon={<ShoppingBag className="h-7 w-7" />}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-3.5">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-zinc-200/90 bg-white p-5"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    className="h-24 w-24 rounded-2xl bg-[#F7F8FA] p-2.5 shrink-0 flex items-center justify-center"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0062FF]">
                      {displayBrand(item.brand)} • {item.categoryName}
                    </span>
                    <Link
                      to={`/product/${item.slug}`}
                      className="block text-sm sm:text-base font-bold text-[#111827] hover:text-[#0062FF] line-clamp-2 mt-0.5"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-xs text-zinc-500 font-mono">SKU: {item.sku}</p>
                    <p className="mt-1 text-sm font-bold text-[#111827] font-mono">
                      {formatBDT(item.unitPrice)} each
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="inline-flex items-center rounded-full border border-zinc-200 bg-[#F7F8FA]">
                      <button
                        type="button"
                        onClick={() =>
                          item.quantity > 1
                            ? updateQuantity(item.productId, item.quantity - 1)
                            : removeFromCart(item.productId)
                        }
                        className="px-3 py-2 text-zinc-600 hover:text-[#0062FF] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-[#111827]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.stock}
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="px-3 py-2 text-zinc-600 hover:text-[#0062FF] disabled:opacity-30 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[96px]">
                      <p className="text-sm sm:text-base font-extrabold text-[#111827] font-mono">
                        {formatBDT(item.unitPrice * item.quantity)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      className="rounded-full p-2 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 rounded-3xl border border-zinc-200/90 bg-white p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#111827]">Order Summary</h2>
              <div className="space-y-2.5 text-sm border-b border-zinc-100 pb-4">
                <div className="flex justify-between text-zinc-600">
                  <span>Items Subtotal</span>
                  <span className="font-mono font-bold text-[#111827]">{formatBDT(subtotal)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Delivery Estimate</span>
                  <span className="font-semibold text-emerald-700">
                    {subtotal >= 50000 ? 'Free (৳50,000+)' : '৳60 – ৳130 at Checkout'}
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-base font-bold text-[#111827]">Estimated Total</span>
                <span className="text-2xl font-extrabold text-[#0062FF] font-mono">
                  {formatBDT(subtotal)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0062FF] py-3.5 text-sm font-bold text-white hover:bg-[#004ED6] transition-colors cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-zinc-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Official Bangladesh Warranty &amp; COD Ready
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
