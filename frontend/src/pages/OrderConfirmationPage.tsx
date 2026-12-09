import { useState, useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Printer,
  Truck,
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import type { Order } from '../types';
import { formatBDT } from '../utils/format';
import { EmptyState } from '../components/common/EmptyState';
import { useCart } from '../context/CartContext';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const { pushToast } = useCart();

  const stateOrder = (location.state as { order?: Order } | null)?.order;
  const [order, setOrder] = useState<Order | null>(stateOrder ?? null);
  const [loading, setLoading] = useState(!stateOrder);
  const [updatingSandbox, setUpdatingSandbox] = useState(false);

  useEffect(() => {
    if (!orderNumber) return;
    if (stateOrder?.orderNumber === orderNumber) return;
    setLoading(true);
    apiRequest<{ order: Order }>(`/orders/${orderNumber}`)
      .then((res) => setOrder(res.order))
      .catch(() => null)
      .finally(() => setLoading(false));
  }, [orderNumber, stateOrder]);

  const handleSandboxAction = async (action: 'authorize_sandbox' | 'cancel_sandbox') => {
    if (!order) return;
    setUpdatingSandbox(true);
    try {
      const res = await apiRequest<{ order: Order; notice: string }>(
        `/orders/${order.orderNumber}/sandbox-payment`,
        {
          method: 'POST',
          body: JSON.stringify({ action }),
        }
      );
      setOrder(res.order);
      pushToast(
        action === 'authorize_sandbox'
          ? 'Sandbox test authorization recorded (no real funds moved).'
          : 'Sandbox checkout cancelled.',
        action === 'authorize_sandbox' ? 'success' : 'info'
      );
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Sandbox update failed', 'error');
    } finally {
      setUpdatingSandbox(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-zinc-500">
        Loading order receipt...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          title="Order Not Found"
          description="We could not locate that order reference."
          actionLabel="Track Another Order"
          actionTo="/track-order"
        />
      </div>
    );
  }

  const isSandboxProvider =
    order.paymentMethod === 'bkash_sandbox' || order.paymentMethod === 'nagad_sandbox';

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="rounded-2xl bg-emerald-600 p-2.5 text-white shrink-0">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              NumanX Order Confirmed
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#111827]">
              Thank You, {order.customerName}!
            </h1>
            <p className="text-sm text-zinc-600 mt-0.5">
              Order Number:{' '}
              <strong className="font-mono text-[#111827]">{order.orderNumber}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs font-bold text-[#111827] hover:bg-zinc-50 cursor-pointer"
          >
            <Printer className="h-4 w-4" /> Print Invoice
          </button>
          <Link
            to={`/track-order?orderNumber=${order.orderNumber}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0062FF] px-4 py-2 text-xs font-bold text-white hover:bg-[#004ED6]"
          >
            <Truck className="h-4 w-4" /> Track Status
          </Link>
        </div>
      </div>

      {isSandboxProvider && (
        <div className="rounded-3xl border border-amber-300 bg-amber-50 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-6 w-6 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-amber-950">
                  {order.paymentMethod === 'bkash_sandbox' ? 'bKash' : 'Nagad'} Sandbox Integration
                  Test Panel
                </h2>
                <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-900 uppercase">
                  SANDBOX MODE — NOT A REAL PAYMENT
                </span>
              </div>
              <p className="text-xs sm:text-sm text-amber-900 mt-1">
                Sandbox Reference: <code className="font-mono font-bold">{order.paymentSandboxRef}</code>
                <br />
                Current Payment State: <strong className="uppercase">{order.paymentStatus}</strong>.
                Live merchant credentials are not configured; use the test controls below to verify
                integration state transitions without processing real money.
              </p>
            </div>
          </div>

          {order.paymentStatus === 'sandbox_awaiting' && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={updatingSandbox}
                onClick={() => handleSandboxAction('authorize_sandbox')}
                className="rounded-full bg-amber-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-amber-800 disabled:opacity-50 cursor-pointer"
              >
                Record Sandbox Test Authorization
              </button>
              <button
                type="button"
                disabled={updatingSandbox}
                onClick={() => handleSandboxAction('cancel_sandbox')}
                className="rounded-full border border-amber-400 bg-white px-5 py-2.5 text-xs font-bold text-amber-900 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
              >
                Cancel Sandbox Session
              </button>
            </div>
          )}

          {order.paymentStatus === 'sandbox_authorized' && (
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-100/80 rounded-2xl px-4 py-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                Sandbox test authorization recorded for QA/integration verification. No live money
                was charged.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Invoice Card */}
      <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-b border-zinc-100 pb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
              Delivery Address
            </p>
            <p className="font-bold text-[#111827]">{order.customerName}</p>
            <p className="text-zinc-600 font-mono text-xs">{order.customerPhone}</p>
            <p className="text-zinc-600 mt-1">
              {order.address}, {order.area}, {order.district}, {order.division}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
              Order &amp; Payment Info
            </p>
            <p className="text-zinc-700">
              Order Status: <strong className="uppercase text-[#0062FF]">{order.orderStatus}</strong>
            </p>
            <p className="text-zinc-700">
              Payment Method:{' '}
              <strong className="uppercase">
                {order.paymentMethod === 'cod'
                  ? 'Cash on Delivery'
                  : order.paymentMethod === 'bkash_sandbox'
                    ? 'bKash (Sandbox)'
                    : 'Nagad (Sandbox)'}
              </strong>
            </p>
            <p className="text-zinc-700">
              Payment Status: <strong className="uppercase">{order.paymentStatus}</strong>
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-left text-xs uppercase text-zinc-400">
                <th className="pb-2.5">Product</th>
                <th className="pb-2.5 text-center">Qty</th>
                <th className="pb-2.5 text-right">Unit Price</th>
                <th className="pb-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 font-semibold text-[#111827]">{item.productName}</td>
                  <td className="py-3 text-center">{item.quantity}</td>
                  <td className="py-3 text-right font-mono">{formatBDT(item.unitPrice)}</td>
                  <td className="py-3 text-right font-mono font-bold">
                    {formatBDT(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ml-auto max-w-xs space-y-2 border-t border-zinc-100 pt-4 text-sm">
          <div className="flex justify-between text-zinc-600">
            <span>Subtotal</span>
            <span className="font-mono">{formatBDT(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-zinc-600">
            <span>Delivery Fee</span>
            <span className="font-mono">
              {order.deliveryFee === 0 ? 'Free' : formatBDT(order.deliveryFee)}
            </span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Discount ({order.couponCode})</span>
              <span className="font-mono">-{formatBDT(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-extrabold text-[#111827]">
            <span>Grand Total</span>
            <span className="font-mono text-[#0062FF]">{formatBDT(order.total)}</span>
          </div>
        </div>

        <div className="flex justify-between items-center pt-2 print:hidden">
          <Link to="/products" className="text-xs font-bold text-[#0062FF] hover:underline">
            ← Continue Shopping
          </Link>
          <Link
            to="/account?tab=orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-zinc-700 hover:text-[#0062FF]"
          >
            View Order History <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
