import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useCart } from '../../context/CartContext';
import type { Category } from '../../types';

export function AdminCategoriesPage() {
  const { pushToast } = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    imageUrl: '/images/prod-ultrabook.jpg',
    displayOrder: 14,
    subcategoriesText: '',
  });

  const loadCategories = () => {
    apiRequest<{ categories: Category[] }>('/admin/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => null);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      description: '',
      imageUrl: '/images/prod-ultrabook.jpg',
      displayOrder: categories.length + 1,
      subcategoriesText: '',
    });
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description,
      imageUrl: cat.imageUrl,
      displayOrder: cat.displayOrder,
      subcategoriesText: cat.subcategories.join(', '),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      displayOrder: Number(form.displayOrder),
      subcategories: form.subcategoriesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (editing) {
        await apiRequest(`/admin/categories/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        pushToast('Category updated.');
      } else {
        await apiRequest('/admin/categories', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        pushToast('Category created.');
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await apiRequest(`/admin/categories/${cat.id}`, { method: 'DELETE' });
      pushToast('Category deleted.', 'info');
      loadCategories();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Cannot delete category', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#111827]">Category Management</h2>
          <p className="text-xs text-zinc-500">Organize storefront departments &amp; mega-menus</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0062FF] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#004ED6] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-zinc-200/90 bg-white p-5 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-12 w-12 rounded-xl bg-[#F7F8FA] object-contain p-1.5 border border-zinc-100"
                />
                <div>
                  <h3 className="text-sm font-extrabold text-[#111827]">{cat.name}</h3>
                  <p className="text-[11px] font-mono text-zinc-400">
                    /{cat.slug} • {cat.productCount} products
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="rounded-full border border-zinc-200 p-1.5 text-zinc-500 hover:text-[#0062FF] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="rounded-full border border-zinc-200 p-1.5 text-zinc-500 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="text-xs text-zinc-600 line-clamp-2">{cat.description}</p>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 mb-4">
              <h3 className="text-base font-extrabold text-[#111827]">
                {editing ? 'Edit Category' : 'Add Category'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer">
                <X className="h-5 w-5 text-zinc-400" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-zinc-700 mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold text-zinc-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold text-zinc-700 mb-1">
                  Subcategories (comma separated)
                </label>
                <input
                  type="text"
                  value={form.subcategoriesText}
                  onChange={(e) => setForm({ ...form, subcategoriesText: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-zinc-300 px-4 py-2 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#0062FF] px-5 py-2 font-bold text-white cursor-pointer"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
