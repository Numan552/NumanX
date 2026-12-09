import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GitCompareArrows, ShoppingCart, Trash2, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import type { Product } from '../types';
import { useCompare } from '../context/CompareContext';
import { useCart } from '../context/CartContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { PriceDisplay } from '../components/common/PriceDisplay';
import { RatingStars } from '../components/common/RatingStars';
import { brandCopy, displayBrand } from '../utils/format';

export function ComparePage() {
  const { items, removeCompare, clearCompare } = useCompare();
  const { addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [diffOnly, setDiffOnly] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      setProducts([]);
      return;
    }
    setLoading(true);
    const ids = items.map((i) => i.id).join(',');
    apiRequest<{ products: Product[] }>(`/products/compare?ids=${ids}`)
      .then((res) => setProducts(res.products))
      .catch(() => null)
      .finally(() => setLoading(false));
  }, [items]);

  const allSpecKeys: Array<{ group: string; key: string }> = [];
  const seen = new Set<string>();
  for (const prod of products) {
    for (const [group, fields] of Object.entries(prod.specifications ?? {})) {
      for (const key of Object.keys(fields)) {
        const id = `${group}::${key}`;
        if (!seen.has(id)) {
          seen.add(id);
          allSpecKeys.push({ group, key });
        }
      }
    }
  }

  const filteredSpecKeys = diffOnly
    ? allSpecKeys.filter(({ group, key }) => {
        const values = products.map((p) => p.specifications?.[group]?.[key] ?? '—');
        return new Set(values).size > 1;
      })
    : allSpecKeys;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Breadcrumbs items={[{ label: 'Compare Products' }]} />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
            Side-by-Side Product Comparison
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
            Compare specifications, pricing, and warranty across up to 4 items.
          </p>
        </div>

        {products.length > 1 && (
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-[#111827] cursor-pointer">
              <input
                type="checkbox"
                checked={diffOnly}
                onChange={(e) => setDiffOnly(e.target.checked)}
                className="rounded border-zinc-300 text-[#0062FF]"
              />
              <span>Show Differences Only</span>
            </label>
            <button
              type="button"
              onClick={clearCompare}
              className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center text-sm text-zinc-500">
            Loading comparison matrix...
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            title="Your Comparison List is Empty"
            description="Select the Compare icon on any product card to evaluate specifications side by side."
            actionLabel="Browse Products"
            actionTo="/products"
            icon={<GitCompareArrows className="h-7 w-7" />}
          />
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-zinc-200 bg-white shadow-2xs">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 bg-[#F7F8FA]">
                  <th className="w-52 p-5 align-top text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Attribute
                  </th>
                  {products.map((prod) => (
                    <th key={prod.id} className="p-5 align-top border-l border-zinc-200 w-64 bg-white">
                      <div className="flex justify-end mb-1">
                        <button
                          type="button"
                          onClick={() => removeCompare(prod.id)}
                          className="text-zinc-400 hover:text-rose-600 p-1 cursor-pointer"
                          title="Remove from comparison"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <Link to={`/product/${prod.slug}`} className="block">
                        <div className="h-36 rounded-2xl bg-[#F7F8FA] p-3 flex items-center justify-center mb-3">
                          <img
                            src={prod.images[0]}
                            alt={prod.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <p className="text-sm font-bold text-[#111827] hover:text-[#0062FF] line-clamp-2">
                          {prod.name}
                        </p>
                      </Link>
                      <div className="mt-2">
                        <PriceDisplay price={prod.price} discountPrice={prod.discountPrice} size="sm" />
                      </div>
                      <button
                        type="button"
                        disabled={prod.stock <= 0}
                        onClick={() => addToCart(prod, 1, true)}
                        className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0062FF] py-2 text-xs font-bold text-white hover:bg-[#004ED6] disabled:opacity-40 cursor-pointer"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" /> Add to Cart
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-xs sm:text-sm">
                <tr>
                  <td className="p-4 font-semibold text-zinc-500 bg-[#F7F8FA]/70">Brand &amp; Category</td>
                  {products.map((p) => (
                    <td key={p.id} className="p-4 border-l border-zinc-100 font-medium text-[#111827]">
                      {displayBrand(p.brand)} • {p.categoryName}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-zinc-500 bg-[#F7F8FA]/70">Rating</td>
                  {products.map((p) => (
                    <td key={p.id} className="p-4 border-l border-zinc-100">
                      <RatingStars rating={p.ratingAvg} reviewCount={p.reviewCount} />
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-zinc-500 bg-[#F7F8FA]/70">Availability</td>
                  {products.map((p) => (
                    <td key={p.id} className="p-4 border-l border-zinc-100 font-semibold text-emerald-700">
                      {p.stock > 0 ? (
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> In Stock ({p.stock})
                        </span>
                      ) : (
                        <span className="text-rose-600">Out of Stock</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-zinc-500 bg-[#F7F8FA]/70">Warranty</td>
                  {products.map((p) => (
                    <td key={p.id} className="p-4 border-l border-zinc-100 text-zinc-700">
                      {brandCopy(p.warranty)}
                    </td>
                  ))}
                </tr>
                {filteredSpecKeys.map(({ group, key }) => (
                  <tr key={`${group}-${key}`} className="hover:bg-[#F7F8FA]/50">
                    <td className="p-4 font-semibold text-zinc-600 bg-[#F7F8FA]/70">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0062FF]">
                        {group}
                      </span>
                      {key}
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-4 border-l border-zinc-100 text-[#111827]">
                        {p.specifications?.[group]?.[key] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
