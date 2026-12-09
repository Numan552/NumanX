import { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Users,
  Boxes,
  ArrowLeft,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../../components/common/BrandLogo';
import { ToastContainer } from '../../components/common/ToastContainer';

const ADMIN_LINKS = [
  { to: '/admin', end: true, label: 'Sales Overview', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/customers', label: 'Customers', icon: Users },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const { user, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      navigate('/login');
    }
  }, [loading, user, navigate]);

  if (loading || !user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] text-sm text-zinc-500">
        Verifying admin session...
      </div>
    );
  }

  const NavItems = (
    <nav className="space-y-1">
      {ADMIN_LINKS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-[#0062FF] text-white'
                  : 'text-zinc-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F8FA] text-[#111827]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#111827] text-white border-r border-zinc-800 p-5">
        <div className="pb-5 border-b border-zinc-800">
          <BrandLogo variant="dark" size="sm" to="/admin" showTagline={false} />
          <p className="mt-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#60A5FA]">
            Admin Console
          </p>
        </div>

        <div className="flex-1 py-6">{NavItems}</div>

        <div className="border-t border-zinc-800 pt-4 space-y-1.5">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Storefront
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 bg-[#111827] text-white p-5 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <BrandLogo variant="dark" size="sm" to="/admin" showTagline={false} />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 py-4">{NavItems}</div>
            <Link to="/" className="text-xs text-[#60A5FA] py-2">
              ← Back to Storefront
            </Link>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-zinc-200/80 px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl border border-zinc-200 p-2 text-zinc-700"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-sm sm:text-base font-extrabold text-[#111827]">
              NumanX Administration
            </h1>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="hidden sm:inline text-zinc-500">
              Signed in as <strong className="text-[#111827]">{user.name}</strong>
            </span>
            <Link
              to="/"
              className="rounded-full border border-zinc-200 px-3.5 py-1.5 font-semibold text-[#0062FF] hover:bg-[#EEF4FF] transition-colors"
            >
              View Store →
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
