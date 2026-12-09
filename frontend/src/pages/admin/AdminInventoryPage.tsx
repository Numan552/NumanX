import { useState, useEffect } from 'react';
import { Plus, Minus, AlertTriangle } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useCart } from '../../context/CartContext';
import type { Product } from '../../types';
import { availabilityBadgeMeta } from '../../utils/format';

export function AdminInventoryPage() {
  const { pushToast } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const loadInventory = () => {
    setLoading(true);
    apiRequest<{ products: Product[] }>('/admin/products')
      .then((res) => setProducts(res.products.sort((a, b) => a.stock - b.stock)))
      .catch(() => null)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const updateStock = async (productId: number, nextStock: number) => {
    const safeStock = Math.max(0, nextStock);
    try {
      const res = await apiRequest<{
        id: number;
        stock: number;
        availabilityStatus: Product['availabilityStatus'];
      }>(`/admin/products/${productId}/stock`, {
        method: 'PATCH',
        body: JSON.stringify({ stock: safeStock }),
      });
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, stock: res.stock, availabilityStatus: res.availabilityStatus }
            : p
        )
      );
      pushToast(`Stock updated to ${res.stock} units.`);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Stock update failed', 'error');
    }
  };

  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#111827]">Inventory Management</h2>
          <p className="text-xs text-zinc-500">
            Real-time warehouse stock levels sorted by lowest stock first
          </p>
        </div>
        {lowStockCount > 0 && (
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>{lowStockCount} SKU(s) low or out of stock</span>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-zinc-200 text-left text-zinc-400 uppercase">
              <th className="pb-2.5">SKU</th>
              <th className="pb-2.5">Product</th>
              <th className="pb-2.5">Status</th>
              <th className="pb-2.5">Sold</th>
              <th className="pb-2.5 text-right">Adjust Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-zinc-400">
                  Loading inventory...
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const badge = availabilityBadgeMeta(p.availabilityStatus, p.stock);
                return (
                  <tr key={p.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="py-3 pr-3 font-mono font-semibold text-zinc-600">{p.sku}</td>
                    <td className="py-3 pr-3 font-bold text-[#111827]">{p.name}</td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3 pr-3 font-mono text-zinc-600">{p.soldCount}</td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateStock(p.id, p.stock - 1)}
                          className="rounded-full border border-zinc-200 p-1.5 hover:bg-zinc-100 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center font-mono font-bold text-[#111827]">
                          {p.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateStock(p.id, p.stock + 1)}
                          className="rounded-full border border-zinc-200 p-1.5 hover:bg-zinc-100 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStock(p.id, p.stock + 10)}
                          className="ml-1 rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[11px] font-bold text-[#0062FF] hover:bg-blue-100 cursor-pointer"
                        >
                          +10
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
