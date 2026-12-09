import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingCart,
  GitCompareArrows,
  Menu,
  X,
  LogOut,
  Package,
  LayoutDashboard,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { apiRequest } from '../../services/api';
import type { Product } from '../../types';
import { formatBDT } from '../../utils/format';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { totalCount, subtotal, setDrawerOpen } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { items: compareItems } = useCompare();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const data = await apiRequest<{ products: Product[] }>(
          `/products?q=${encodeURIComponent(trimmed)}&limit=6`
        );
        if (!cancelled) {
          setResults(data.products);
          setDropdownOpen(true);
        }
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setDropdownOpen(false);
    if (trimmed) {
      navigate(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <header className="bg-white border-b border-zinc-200/80 relative z-40">
      <div className="mx-auto max-w-7xl px-3 sm:px-4 py-3.5 flex items-center justify-between gap-2 lg:gap-8">
        {/* Mobile Hamburger + Logo */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open category menu"
            className="lg:hidden rounded-xl border border-zinc-200 p-1.5 sm:p-2 text-zinc-700 hover:bg-zinc-50 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <BrandLogo />
        </div>

        {/* Predictive Search Bar (Desktop & Tablet) */}
        <div ref={searchRef} className="hidden md:block flex-1 max-w-xl relative">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim().length >= 2) setDropdownOpen(true);
              }}
              onFocus={() => {
                if (results.length > 0) setDropdownOpen(true);
              }}
              placeholder="Search laptops, RTX GPUs, monitors, smartphones, SKU..."
              className="w-full rounded-full border border-zinc-200 bg-[#F7F8FA] py-2.5 pl-10 pr-24 text-sm text-[#111827] placeholder:text-zinc-400 focus:border-[#0062FF] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0062FF]/10 transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setResults([]);
                  setDropdownOpen(false);
                }}
                className="absolute right-14 p-1 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              aria-label="Search products"
              className="absolute right-1.5 rounded-full bg-[#111827] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0062FF] transition-colors cursor-pointer"
            >
              {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Search'}
            </button>
          </form>

          {dropdownOpen && query.trim().length >= 2 && (
            <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl border border-zinc-200 bg-white shadow-xl shadow-zinc-900/10 overflow-hidden z-50">
              {results.length === 0 && !searching ? (
                <div className="px-4 py-7 text-center text-sm text-zinc-500">
                  No products found for "{query}". Try another keyword or browse categories.
                </div>
              ) : (
                <div className="divide-y divide-zinc-100 max-h-96 overflow-y-auto nx-scroll">
                  {results.map((item) => (
                    <Link
                      key={item.id}
                      to={`/product/${item.slug}`}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3.5 px-4 py-3 hover:bg-[#F7F8FA] transition-colors"
                    >
                      <img
                        src={item.images[0]}
                        alt={item.name}
                        className="h-12 w-12 rounded-xl border border-zinc-100 bg-[#F7F8FA] object-contain p-1.5 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#111827] truncate">{item.name}</p>
                        <p className="text-xs text-zinc-500">
                          {item.brand} • {item.categoryName}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-[#111827] font-mono">
                          {formatBDT(item.effectivePrice)}
                        </p>
                        {item.discountPrice && item.discountPrice < item.price && (
                          <p className="text-[11px] text-zinc-400 line-through font-mono">
                            {formatBDT(item.price)}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="w-full bg-[#F7F8FA] px-4 py-2.5 text-center text-xs font-bold text-[#0062FF] hover:bg-[#EEF4FF] transition-colors cursor-pointer"
                  >
                    See all results for "{query}" →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Compare Icon */}
          <Link
            to="/compare"
            className="relative flex items-center gap-1.5 rounded-full border border-zinc-200 p-2 sm:px-3 sm:py-2 text-zinc-700 hover:border-zinc-300 hover:bg-[#F7F8FA] hover:text-[#111827] transition-colors"
            title="Compare Products"
          >
            <GitCompareArrows className="h-4 w-4" />
            <span className="hidden xl:inline text-xs font-semibold">Compare</span>
            {compareItems.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0062FF] px-1 text-[10px] font-bold text-white">
                {compareItems.length}
              </span>
            )}
          </Link>

          {/* Wishlist Icon */}
          <Link
            to="/wishlist"
            className="relative flex items-center gap-1.5 rounded-full border border-zinc-200 p-2 sm:px-3 sm:py-2 text-zinc-700 hover:border-zinc-300 hover:bg-[#F7F8FA] hover:text-[#111827] transition-colors"
            title="Wishlist"
          >
            <Heart className="h-4 w-4" />
            <span className="hidden xl:inline text-xs font-semibold">Wishlist</span>
            {wishlistItems.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#111827] px-1 text-[10px] font-bold text-white">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          {/* Account Menu / Sign In */}
          <div ref={accountRef} className="relative">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="flex items-center gap-1.5 rounded-full border border-zinc-200 p-1.5 sm:px-2.5 sm:py-1.5 text-zinc-700 hover:border-zinc-300 hover:bg-[#F7F8FA] transition-colors cursor-pointer"
                >
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0062FF] text-[11px] font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden lg:inline text-xs font-semibold max-w-[90px] truncate text-[#111827]">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-zinc-400 hidden sm:block" />
                </button>
                {accountMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-zinc-200 bg-white py-2 shadow-xl z-50">
                    <div className="border-b border-zinc-100 px-4 py-2.5">
                      <p className="text-xs font-bold text-[#111827] truncate">{user.name}</p>
                      <p className="text-[11px] text-zinc-500 truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/account"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-zinc-700 hover:bg-[#F7F8FA] hover:text-[#111827]"
                    >
                      <User className="h-4 w-4" /> My Account
                    </Link>
                    <Link
                      to="/account?tab=orders"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-zinc-700 hover:bg-[#F7F8FA] hover:text-[#111827]"
                    >
                      <Package className="h-4 w-4" /> Order History
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-[#0062FF] bg-[#EEF4FF] hover:bg-blue-100"
                      >
                        <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2.5 border-t border-zinc-100 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 mt-1 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 rounded-full border border-zinc-200 p-2 sm:px-3 sm:py-2 text-zinc-700 hover:border-zinc-300 hover:bg-[#F7F8FA] hover:text-[#111827] transition-colors"
              >
                <User className="h-4 w-4" />
                <span className="hidden lg:inline text-xs font-semibold">Account</span>
              </Link>
            )}
          </div>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative flex items-center gap-2 rounded-full bg-[#0062FF] p-2 sm:px-4 sm:py-2 text-white shadow-xs hover:bg-[#004ED6] transition-colors cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4" />
            <div className="hidden sm:flex items-center gap-1.5 leading-none">
              <span className="text-xs font-bold">{totalCount}</span>
              <span className="text-white/40">•</span>
              <span className="text-xs font-bold font-mono">{formatBDT(subtotal)}</span>
            </div>
            {totalCount > 0 && (
              <span className="sm:hidden absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#111827] px-1 text-[10px] font-bold text-white">
                {totalCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden border-t border-zinc-100 px-3 py-2.5 bg-[#F7F8FA]">
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search laptops, monitors, phones..."
            className="w-full rounded-full border border-zinc-200 bg-white py-2 pl-9 pr-12 text-sm text-[#111827] focus:border-[#0062FF] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Mobile search"
            className="absolute right-1.5 rounded-full bg-[#111827] p-1.5 text-white"
          >
            <Search className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </header>
  );
}
