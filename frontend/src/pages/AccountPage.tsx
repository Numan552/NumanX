import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User as UserIcon, Package, Truck, LogOut, Save, LayoutDashboard } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { BANGLADESH_DIVISIONS } from '../data/bangladeshLocations';
import { formatBDT, isValidBDMobile, normalizeBDMobile } from '../utils/format';
import type { Order, User } from '../types';
import { EmptyState } from '../components/common/EmptyState';

export function AccountPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, loading: authLoading, logout, updateProfileState } = useAuth();
  const { pushToast } = useCart();

  const activeTab = searchParams.get('tab') === 'orders' ? 'orders' : 'profile';
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
      setDivision(user.division || 'Dhaka');
      setDistrict(user.district || 'Dhaka');
      setArea(user.area || '');
      setAddress(user.address || '');

      setLoadingOrders(true);
      apiRequest<{ orders: Order[] }>('/orders/my')
        .then((res) => setOrders(res.orders))
        .catch(() => null)
        .finally(() => setLoadingOrders(false));
    }
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-zinc-500">
        Loading account...
      </div>
    );
  }

  const divObj = BANGLADESH_DIVISIONS.find((d) => d.name === division) ?? BANGLADESH_DIVISIONS[0];
  const distObj = divObj.districts.find((d) => d.name === district) ?? divObj.districts[0];

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidBDMobile(phone)) {
      pushToast('Please enter a valid Bangladesh mobile number (+8801XXXXXXXXX).', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await apiRequest<{ user: User }>('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: name.trim(),
          phone: normalizeBDMobile(phone),
          division,
          district,
          area,
          address: address.trim(),
        }),
      });
      updateProfileState(res.user);
      pushToast('Profile & delivery address updated.');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 rounded-3xl border border-zinc-200/90 bg-white p-5 space-y-4">
          <div className="border-b border-zinc-100 pb-4">
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#111827] text-sm font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <p className="text-sm font-extrabold text-[#111827]">{user.name}</p>
            <p className="text-xs text-zinc-500 truncate">{user.email}</p>
            <span className="mt-2 inline-block rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#0062FF]">
              {user.role}
            </span>
          </div>

          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-[#111827] text-white'
                  : 'text-zinc-700 hover:bg-[#F7F8FA]'
              }`}
            >
              <UserIcon className="h-4 w-4" /> Profile &amp; Address
            </button>
            <button
              type="button"
              onClick={() => setSearchParams({ tab: 'orders' })}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-[#111827] text-white'
                  : 'text-zinc-700 hover:bg-[#F7F8FA]'
              }`}
            >
              <Package className="h-4 w-4" /> Order History ({orders.length})
            </button>
            {user.role === 'admin' && (
              <Link
                to="/admin"
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#0062FF] bg-[#EEF4FF] hover:bg-blue-100"
              >
                <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/login', { replace: true });
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </nav>
        </aside>

        <div className="lg:col-span-9">
          {activeTab === 'profile' ? (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-7 space-y-5"
            >
              <h1 className="text-xl font-extrabold text-[#111827]">
                Profile &amp; Saved Bangladesh Delivery Address
              </h1>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Bangladesh Mobile (+880)
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm font-mono focus:border-[#0062FF] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">Division</label>
                  <select
                    value={division}
                    onChange={(e) => {
                      const nextDiv = e.target.value;
                      setDivision(nextDiv);
                      const found = BANGLADESH_DIVISIONS.find((d) => d.name === nextDiv);
                      if (found?.districts[0]) {
                        setDistrict(found.districts[0].name);
                        setArea(found.districts[0].areas[0] ?? '');
                      }
                    }}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
                  >
                    {BANGLADESH_DIVISIONS.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">District</label>
                  <select
                    value={district}
                    onChange={(e) => {
                      setDistrict(e.target.value);
                      const d = divObj.districts.find((x) => x.name === e.target.value);
                      if (d) setArea(d.areas[0] ?? '');
                    }}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
                  >
                    {divObj.districts.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">Area / Thana</label>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
                  >
                    {distObj.areas.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-[#0062FF] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#004ED6] disabled:opacity-50 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <h1 className="text-xl font-extrabold text-[#111827]">Your Order History</h1>
              {loadingOrders ? (
                <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
                  Loading orders...
                </div>
              ) : orders.length === 0 ? (
                <EmptyState
                  title="No Orders Placed Yet"
                  description="Once you place an order, you can inspect invoices and track live courier updates here."
                  actionLabel="Browse Products"
                  actionTo="/products"
                />
              ) : (
                orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-3xl border border-zinc-200/90 bg-white p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3">
                      <div>
                        <p className="text-sm font-extrabold font-mono text-[#111827]">
                          {ord.orderNumber}
                        </p>
                        <p className="text-xs text-zinc-500">
                          Placed on {new Date(ord.createdAt).toLocaleString('en-BD')}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="rounded-full bg-[#EEF4FF] px-3 py-1 text-xs font-bold uppercase text-[#0062FF]">
                          {ord.orderStatus}
                        </span>
                        <span className="text-base font-extrabold font-mono text-[#111827]">
                          {formatBDT(ord.total)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {ord.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-xs">
                          <span className="text-zinc-700 font-medium">
                            {item.productName} × {item.quantity}
                          </span>
                          <span className="font-mono font-bold text-[#111827]">
                            {formatBDT(item.lineTotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-zinc-100 text-xs">
                      <span className="text-zinc-500">
                        Payment: <strong className="uppercase">{ord.paymentMethod}</strong> (
                        {ord.paymentStatus})
                      </span>
                      <div className="flex items-center gap-4">
                        <Link
                          to={`/order-confirmation/${ord.orderNumber}`}
                          className="font-bold text-zinc-700 hover:text-[#0062FF]"
                        >
                          View Invoice
                        </Link>
                        <Link
                          to={`/track-order?orderNumber=${ord.orderNumber}`}
                          className="inline-flex items-center gap-1 font-bold text-[#0062FF] hover:underline"
                        >
                          <Truck className="h-3.5 w-3.5" /> Track Order
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
