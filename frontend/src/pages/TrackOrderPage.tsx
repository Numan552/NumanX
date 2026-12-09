import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Truck, CheckCircle2, Package, Clock, XCircle } from 'lucide-react';
import { apiRequest } from '../services/api';
import type { Order } from '../types';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { formatBDT } from '../utils/format';
import { DEMO_CONTACT } from '../data/bangladeshLocations';

const STEPS = [
  { key: 'pending', label: 'Order Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Packed & QC' },
  { key: 'shipped', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOrder = searchParams.get('orderNumber') ?? '';

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookupOrder = async (targetNumber: string, targetPhone: string) => {
    if (!targetNumber.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ orderNumber: targetNumber.trim() });
      if (targetPhone.trim()) params.set('phone', targetPhone.trim());
      const res = await apiRequest<{ order: Order }>(`/orders/track?${params.toString()}`);
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Order not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrder) {
      lookupOrder(initialOrder, '');
    }
  }, [initialOrder]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ orderNumber: orderNumber.trim() });
    lookupOrder(orderNumber, phone);
  };

  const currentStepIndex = order
    ? STEPS.findIndex((s) => s.key === order.orderStatus)
    : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <Breadcrumbs items={[{ label: 'Track Order' }]} />

      <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3.5">
          <div className="rounded-2xl bg-[#EEF4FF] p-3 text-[#0062FF]">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#111827]">
              Track Your NumanX Order
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500">
              Enter your order number (e.g. <code className="font-mono">NTB-261204-G7H8J9</code>) to
              check live courier status.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order Number (e.g. NTB-261204-G7H8J9)"
            className="sm:col-span-6 rounded-full border border-zinc-200 bg-[#F7F8FA] px-4 py-2.5 text-sm font-mono uppercase focus:border-[#0062FF] focus:bg-white focus:outline-none"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (Optional: +8801...)"
            className="sm:col-span-4 rounded-full border border-zinc-200 bg-[#F7F8FA] px-4 py-2.5 text-sm font-mono focus:border-[#0062FF] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0062FF] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#004ED6] disabled:opacity-50 cursor-pointer"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? '...' : 'Track'}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
          <span>Sample orders:</span>
          {['NTB-261204-G7H8J9', 'NTB-261206-K1L2M3', 'NTB-261201-A1B2C3'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setOrderNumber(sample);
                setPhone('');
                lookupOrder(sample, '');
              }}
              className="rounded-full bg-[#F7F8FA] border border-zinc-200 px-3 py-1 font-mono font-semibold text-[#0062FF] hover:bg-[#EEF4FF] cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {order && (
        <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Tracking Reference
              </p>
              <h2 className="text-xl font-extrabold font-mono text-[#111827]">
                {order.orderNumber}
              </h2>
              <p className="text-xs text-zinc-500">
                Destination: {order.area}, {order.district}, {order.division}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-full bg-[#EEF4FF] px-3 py-1 text-xs font-extrabold uppercase text-[#0062FF]">
                {order.orderStatus}
              </span>
              <p className="mt-1 text-sm font-bold font-mono text-[#111827]">
                Total: {formatBDT(order.total)}
              </p>
            </div>
          </div>

          {order.orderStatus === 'cancelled' ? (
            <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              <XCircle className="h-5 w-5 shrink-0" />
              <span>
                This order has been cancelled. Contact demo support ({DEMO_CONTACT.phone} •{' '}
                {DEMO_CONTACT.email}) for details.
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {STEPS.map((step, idx) => {
                const completed = currentStepIndex >= idx;
                return (
                  <div
                    key={step.key}
                    className={`rounded-2xl border p-3.5 text-center ${
                      completed
                        ? 'border-[#0062FF] bg-[#EEF4FF]/60 text-[#0062FF]'
                        : 'border-zinc-200 bg-[#F7F8FA] text-zinc-400'
                    }`}
                  >
                    <div className="flex justify-center mb-1.5">
                      {completed ? (
                        <CheckCircle2 className="h-5 w-5 text-[#0062FF]" />
                      ) : (
                        <Clock className="h-5 w-5" />
                      )}
                    </div>
                    <p className="text-xs font-bold">{step.label}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div>
            <h3 className="text-sm font-extrabold text-[#111827] mb-3 flex items-center gap-1.5">
              <Package className="h-4 w-4 text-[#0062FF]" /> Status Timeline &amp; Items
            </h3>
            <div className="space-y-3 border-l-2 border-[#0062FF]/25 pl-4 ml-1.5">
              {order.statusHistory.map((ev, idx) => (
                <div key={idx} className="text-xs">
                  <p className="font-bold text-[#111827] uppercase">{ev.status}</p>
                  <p className="text-zinc-600">{ev.note}</p>
                  <p className="text-[11px] text-zinc-400">
                    {new Date(ev.createdAt).toLocaleString('en-BD')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-100 flex justify-end">
            <Link
              to={`/order-confirmation/${order.orderNumber}`}
              className="text-xs font-bold text-[#0062FF] hover:underline"
            >
              View Full Printable Invoice →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
