import { Link } from 'react-router-dom';
import { X, ChevronRight, User, Package, Truck, MapPin, LayoutDashboard, GitCompareArrows, PhoneCall, Info } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import type { Category } from '../../types';

interface MobileNavDrawerProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
}

export function MobileNavDrawer({ open, onClose, categories }: MobileNavDrawerProps) {
  const { user } = useAuth();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      <div className="fixed inset-0 bg-[#111827]/45 backdrop-blur-xs" onClick={onClose} />
      <aside className="relative z-10 w-80 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3.5">
          <BrandLogo size="sm" showTagline={false} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto nx-scroll p-4 space-y-5">
          <div className="grid grid-cols-2 gap-2">
            <Link
              to={user ? '/account' : '/login'}
              onClick={onClose}
              className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2.5 text-xs font-semibold text-[#111827] hover:border-[#0062FF]"
            >
              <User className="h-4 w-4 text-[#0062FF]" />
              <span>{user ? 'My Account' : 'Sign In'}</span>
            </Link>
            <Link
              to="/track-order"
              onClick={onClose}
              className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2.5 text-xs font-semibold text-[#111827] hover:border-[#0062FF]"
            >
              <Truck className="h-4 w-4 text-[#0062FF]" />
              <span>Track Order</span>
            </Link>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={onClose}
                className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-[#0062FF] px-3 py-2.5 text-xs font-bold text-white"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Admin Dashboard</span>
              </Link>
            )}
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2 px-1">
              All 13 Categories
            </p>
            <ul className="space-y-0.5">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    onClick={onClose}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-[#F7F8FA] hover:text-[#0062FF]"
                  >
                    <span>{cat.name}</span>
                    <ChevronRight className="h-4 w-4 text-zinc-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-zinc-100 pt-4 space-y-1">
            <Link
              to="/products?section=offers"
              onClick={onClose}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#0062FF] hover:bg-[#EEF4FF]"
            >
              <Package className="h-4 w-4" /> Special Offers &amp; Deals
            </Link>
            <Link
              to="/compare"
              onClick={onClose}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-600 hover:bg-[#F7F8FA]"
            >
              <GitCompareArrows className="h-4 w-4" /> Compare Products
            </Link>
            <Link
              to="/info/showrooms"
              onClick={onClose}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-600 hover:bg-[#F7F8FA]"
            >
              <MapPin className="h-4 w-4" /> Demo Showroom Locations
            </Link>
            <Link
              to="/contact"
              onClick={onClose}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-600 hover:bg-[#F7F8FA]"
            >
              <PhoneCall className="h-4 w-4" /> Contact Details (Demo)
            </Link>
            <Link
              to="/info/about"
              onClick={onClose}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-600 hover:bg-[#F7F8FA]"
            >
              <Info className="h-4 w-4" /> About NumanX
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
