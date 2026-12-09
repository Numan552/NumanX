import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowRight, Sparkles } from 'lucide-react';
import type { Category } from '../../types';

interface CategoryNavbarProps {
  categories: Category[];
}

export function CategoryNavbar({ categories }: CategoryNavbarProps) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  return (
    <nav
      aria-label="Product Categories"
      className="hidden lg:block sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-zinc-200/80"
      onMouseLeave={() => setHoveredSlug(null)}
    >
      <div className="mx-auto max-w-7xl px-4 relative">
        <div className="flex items-center justify-between gap-2">
          <ul className="flex items-center flex-wrap gap-0.5 py-1.5">
            {categories.map((cat) => {
              const isActive = hoveredSlug === cat.slug;
              return (
                <li
                  key={cat.id}
                  onMouseEnter={() => setHoveredSlug(cat.slug)}
                  className="relative"
                >
                  <Link
                    to={`/category/${cat.slug}`}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#EEF4FF] text-[#0062FF]'
                        : 'text-zinc-700 hover:bg-zinc-100/80 hover:text-[#111827]'
                    }`}
                  >
                    <span>{cat.name}</span>
                    {cat.subcategories.length > 0 && (
                      <ChevronDown className="h-3 w-3 opacity-45" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <Link
            to="/products?section=offers"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-3.5 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#0062FF] transition-colors shrink-0"
          >
            <Sparkles className="h-3 w-3 text-[#60A5FA]" />
            <span>Special Offers</span>
          </Link>
        </div>

        {/* Minimalist Architectural Mega Menu */}
        {hoveredSlug && (() => {
          const activeCategory = categories.find((c) => c.slug === hoveredSlug);
          if (!activeCategory) return null;

          return (
            <div className="absolute left-4 right-4 top-full rounded-b-2xl border border-t-0 border-zinc-200 bg-white p-7 shadow-2xl shadow-zinc-900/10 z-40 grid grid-cols-12 gap-8 animate-fade-up">
              <div className="col-span-5 space-y-3">
                <span className="inline-block rounded-full bg-[#EEF4FF] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0062FF]">
                  {activeCategory.productCount} Products
                </span>
                <h3 className="text-xl font-extrabold text-[#111827]">
                  {activeCategory.name}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  {activeCategory.description}
                </p>
                <div className="pt-1">
                  <Link
                    to={`/category/${activeCategory.slug}`}
                    onClick={() => setHoveredSlug(null)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0062FF] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#004ED6] transition-colors"
                  >
                    <span>Browse All {activeCategory.name}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="col-span-4 border-l border-zinc-100 pl-7">
                <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-3">
                  Popular Segments
                </p>
                <ul className="space-y-1.5">
                  {activeCategory.subcategories.map((sub) => (
                    <li key={sub}>
                      <Link
                        to={`/category/${activeCategory.slug}`}
                        onClick={() => setHoveredSlug(null)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-[#F7F8FA] hover:text-[#0062FF] transition-colors"
                      >
                        <span>{sub}</span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-40" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-3 flex items-center justify-center rounded-2xl bg-[#F7F8FA] p-5 border border-zinc-100">
                <img
                  src={activeCategory.imageUrl}
                  alt={activeCategory.name}
                  className="max-h-36 object-contain"
                />
              </div>
            </div>
          );
        })()}
      </div>
    </nav>
  );
}
