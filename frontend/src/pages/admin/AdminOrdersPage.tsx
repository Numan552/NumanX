import { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatBDT } from '../../utils/format';

interface AdminOrderRow {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  division: string;
  district: string;
  area: string;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  items: Array<{ id: number; product_name: string; quantity: number }>;
}

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const PAYMENT_STATUSES = [
  'pending',
  'sandbox_awaiting',
  'sandbox_authorized',
  'sandbox_cancelled',
  'paid',
  'failed',
];

export function AdminOrdersPage() {
  const { pushToast } = useCart();
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    setLoading(true);
    const qs = filterStatus ? `?status=${filterStatus}` : '';
    apiRequest<{ orders: AdminOrderRow[] }>(`/admin/orders${qs}`)
      .then((res) => setOrders(res.orders))
      .catch(() => null)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const handleStatusChange = async (
    orderId: number,
    orderStatus: string,
    paymentStatus?: string
  ) => {
    try {
      await apiRequest(`/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ orderStatus, ...(paymentStatus ? { paymentStatus } : {}) }),
      });
      pushToast(`Order #${orderId} updated.`);
      loadOrders();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Status update failed', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#111827]">Order Management</h2>
          <p className="text-xs text-zinc-500">Verify COD &amp; sandbox MFS orders and dispatch status</p>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-bold"
        >
          <option value="">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-zinc-200 text-left text-zinc-400 uppercase">
              <th className="pb-2.5">Order #</th>
              <th className="pb-2.5">Customer &amp; Phone</th>
              <th className="pb-2.5">Destination</th>
              <th className="pb-2.5">Payment</th>
              <th className="pb-2.5">Total</th>
              <th className="pb-2.5">Order Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-zinc-400">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-zinc-400">
                  No orders matching this filter.
                </td>
              </tr>
            ) : (
              orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-[#F7F8FA]/70">
                  <td className="py-3 pr-3">
                    <p className="font-mono font-bold text-[#111827]">{ord.orderNumber}</p>
                    <p className="text-[10px] text-zinc-500">
                      {ord.items.length} item(s) • {new Date(ord.createdAt).toLocaleDateString('en-BD')}
                    </p>
                  </td>
                  <td className="py-3 pr-3">
                    <p className="font-bold text-[#111827]">{ord.customerName}</p>
                    <p className="font-mono text-[11px] text-zinc-500">{ord.customerPhone}</p>
                  </td>
                  <td className="py-3 pr-3 text-zinc-600">
                    {ord.area}, {ord.district}
                  </td>
                  <td className="py-3 pr-3">
                    <span className="font-bold uppercase text-[#111827] block mb-1">
                      {ord.paymentMethod}
                    </span>
                    <select
                      value={ord.paymentStatus}
                      onChange={(e) =>
                        handleStatusChange(ord.id, ord.orderStatus, e.target.value)
                      }
                      aria-label={`Payment status for ${ord.orderNumber}`}
                      className="rounded-lg border border-zinc-200 bg-[#F7F8FA] px-2 py-0.5 text-[10px] font-bold uppercase text-zinc-700"
                    >
                      {PAYMENT_STATUSES.map((ps) => (
                        <option key={ps} value={ps}>
                          {ps}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 pr-3 font-mono font-bold text-[#0062FF]">
                    {formatBDT(ord.total)}
                  </td>
                  <td className="py-3">
                    <select
                      value={ord.orderStatus}
                      onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                      className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1 text-xs font-bold uppercase text-[#111827] focus:border-[#0062FF]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
