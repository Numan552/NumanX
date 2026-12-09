import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useCart } from '../../context/CartContext';
import type { Category, Product } from '../../types';
import { displayBrand, formatBDT } from '../../utils/format';

export function AdminProductsPage() {
  const { pushToast } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    brand: '',
    categoryId: 2,
    price: 0,
    discountPrice: '',
    stock: 10,
    warranty: '2 Years Official Warranty',
    image: '/images/prod-ultrabook.jpg',
    shortSpecsText: '',
    description: '',
    isFeatured: false,
    isLatest: true,
    isBestseller: false,
    isSpecialOffer: false,
    isRecommended: false,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        apiRequest<{ products: Product[] }>(`/admin/products?q=${encodeURIComponent(search)}`),
        apiRequest<{ categories: Category[] }>('/admin/categories'),
      ]);
      setProducts(prodRes.products);
      setCategories(catRes.categories);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search]);

  const openCreateModal = () => {
    setEditing(null);
    setForm({
      name: '',
      sku: `NX-${Date.now().toString().slice(-5)}`,
      brand: 'ASUS',
      categoryId: categories[1]?.id ?? categories[0]?.id ?? 2,
      price: 50000,
      discountPrice: '47500',
      stock: 12,
      warranty: '2 Years Official Warranty',
      image: '/images/prod-ultrabook.jpg',
      shortSpecsText: 'Intel / AMD Latest Gen\n16GB RAM, 512GB NVMe SSD\nOfficial Bangladesh Warranty',
      description: 'Official hardware backed by NumanX service and warranty coverage.',
      isFeatured: false,
      isLatest: true,
      isBestseller: false,
      isSpecialOffer: false,
      isRecommended: false,
    });
    setModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditing(prod);
    setForm({
      name: prod.name,
      sku: prod.sku,
      brand: prod.brand,
      categoryId: prod.categoryId,
      price: prod.price,
      discountPrice: prod.discountPrice !== null ? String(prod.discountPrice) : '',
      stock: prod.stock,
      warranty: prod.warranty,
      image: prod.images[0] ?? '/images/prod-ultrabook.jpg',
      shortSpecsText: prod.shortSpecs.join('\n'),
      description: prod.description ?? '',
      isFeatured: prod.isFeatured,
      isLatest: prod.isLatest,
      isBestseller: prod.isBestseller,
      isSpecialOffer: prod.isSpecialOffer,
      isRecommended: prod.isRecommended,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      brand: form.brand.trim(),
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      discountPrice: form.discountPrice.trim() ? Number(form.discountPrice) : null,
      stock: Number(form.stock),
      warranty: form.warranty.trim(),
      images: [form.image.trim() || '/images/prod-ultrabook.jpg'],
      shortSpecs: form.shortSpecsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      specifications: editing?.specifications ?? {
        General: { Brand: form.brand.trim(), Warranty: form.warranty.trim() },
      },
      description: form.description.trim(),
      isFeatured: form.isFeatured,
      isLatest: form.isLatest,
      isBestseller: form.isBestseller,
      isSpecialOffer: form.isSpecialOffer,
      isRecommended: form.isRecommended,
    };

    try {
      if (editing) {
        await apiRequest(`/admin/products/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        pushToast('Product updated successfully.');
      } else {
        await apiRequest('/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        pushToast('New product created.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete product "${name}"?`)) return;
    try {
      await apiRequest(`/admin/products/${id}`, { method: 'DELETE' });
      pushToast('Product deleted.', 'info');
      loadData();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#111827]">Product Management</h2>
          <p className="text-xs text-zinc-500">Add, edit, price, and curate NumanX catalog inventory</p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0062FF] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#004ED6] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, SKU, or brand..."
            className="w-full rounded-full border border-zinc-200 bg-[#F7F8FA] pl-10 pr-4 py-2 text-xs focus:border-[#0062FF] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-left text-zinc-400 uppercase">
                <th className="pb-2.5">Product</th>
                <th className="pb-2.5">Category</th>
                <th className="pb-2.5">Regular / Cash Price</th>
                <th className="pb-2.5">Stock</th>
                <th className="pb-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-zinc-400">
                    Loading products...
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F7F8FA]/70">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-10 w-10 rounded-xl bg-[#F7F8FA] object-contain p-1 border border-zinc-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-[#111827] line-clamp-1">{p.name}</p>
                          <p className="text-[11px] font-mono text-zinc-400">
                            {p.sku} • {displayBrand(p.brand)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-zinc-600">{p.categoryName}</td>
                    <td className="py-3 font-mono">
                      <span className="font-bold text-[#0062FF]">{formatBDT(p.effectivePrice)}</span>
                      {p.discountPrice && (
                        <span className="block text-[10px] text-zinc-400 line-through">
                          {formatBDT(p.price)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 font-mono font-bold">
                      <span className={p.stock <= 5 ? 'text-amber-600' : 'text-emerald-700'}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="rounded-full border border-zinc-200 p-1.5 text-zinc-600 hover:border-[#0062FF] hover:text-[#0062FF] cursor-pointer"
                        title="Edit product"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id, p.name)}
                        className="rounded-full border border-zinc-200 p-1.5 text-zinc-600 hover:border-rose-300 hover:text-rose-600 cursor-pointer"
                        title="Delete product"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3 mb-4">
              <h3 className="text-lg font-extrabold text-[#111827]">
                {editing ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-zinc-700 mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">SKU *</label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Brand *</label>
                  <input
                    type="text"
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Category *</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Image Path</label>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Regular Price (৳) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">
                    Cash Discount Price (৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.discountPrice}
                    onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                    placeholder="Optional"
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Stock Qty *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Warranty</label>
                  <input
                    type="text"
                    value={form.warranty}
                    onChange={(e) => setForm({ ...form, warranty: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-zinc-700 mb-1">
                    Key Spec Bullets (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={form.shortSpecsText}
                    onChange={(e) => setForm({ ...form, shortSpecsText: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-zinc-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                {[
                  ['isFeatured', 'Featured'],
                  ['isLatest', 'Latest'],
                  ['isBestseller', 'Best Seller'],
                  ['isSpecialOffer', 'Special Offer'],
                  ['isRecommended', 'Recommended'],
                ].map(([key, label]) => (
                  <label key={key} className="inline-flex items-center gap-1.5 font-semibold">
                    <input
                      type="checkbox"
                      checked={form[key as keyof typeof form] as boolean}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-zinc-300 px-4 py-2 font-bold text-zinc-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#0062FF] px-6 py-2 font-bold text-white hover:bg-[#004ED6] cursor-pointer"
                >
                  {editing ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
