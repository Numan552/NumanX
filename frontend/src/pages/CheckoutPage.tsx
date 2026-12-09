import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Truck,
  ShieldCheck,
  AlertTriangle,
  Tag,
  CheckCircle2,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { BANGLADESH_DIVISIONS } from '../data/bangladeshLocations';
import {
  calculateDeliveryFee,
  formatBDT,
  isValidBDMobile,
  normalizeBDMobile,
} from '../utils/format';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import type { DeliveryMethod, Order, PaymentMethod } from '../types';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, subtotal, clearCart, pushToast } = useCart();

  const [customerName, setCustomerName] = useState(user?.name ?? '');
  const [customerEmail, setCustomerEmail] = useState(user?.email ?? '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone ?? '+8801');
  const [division, setDivision] = useState(user?.division || 'Dhaka');
  const [district, setDistrict] = useState(user?.district || 'Dhaka');
  const [area, setArea] = useState(user?.area || 'Dhanmondi');
  const [address, setAddress] = useState(user?.address || '');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('dhaka_express');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [notes, setNotes] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(
    null
  );
  const [couponError, setCouponError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setCustomerEmail((prev) => prev || user.email);
      setCustomerPhone((prev) => (prev === '+8801' ? user.phone : prev));
      if (user.division) setDivision(user.division);
      if (user.district) {
        setDistrict(user.district);
        const divMatch = BANGLADESH_DIVISIONS.find((d) => d.name === (user.division || division));
        const distMatch = divMatch?.districts.find((d) => d.name === user.district);
        if (distMatch && deliveryMethod !== 'store_pickup') {
          setDeliveryMethod(
            distMatch.tier === 'dhaka_metro'
              ? 'dhaka_express'
              : distMatch.tier === 'dhaka_suburban'
                ? 'suburban_courier'
                : 'nationwide_courier'
          );
        }
      }
      if (user.area) setArea(user.area);
      if (user.address) setAddress((prev) => prev || user.address);
    }
  }, [user]);

  const divisionObj =
    BANGLADESH_DIVISIONS.find((d) => d.name === division) ?? BANGLADESH_DIVISIONS[0];
  const districtObj =
    divisionObj.districts.find((dist) => dist.name === district) ?? divisionObj.districts[0];

  const handleDivisionChange = (nextDivision: string) => {
    setDivision(nextDivision);
    const nextDiv = BANGLADESH_DIVISIONS.find((d) => d.name === nextDivision);
    const nextDist = nextDiv?.districts[0];
    if (nextDist) {
      setDistrict(nextDist.name);
      setArea(nextDist.areas[0] ?? '');
      if (deliveryMethod !== 'store_pickup') {
        setDeliveryMethod(
          nextDist.tier === 'dhaka_metro'
            ? 'dhaka_express'
            : nextDist.tier === 'dhaka_suburban'
              ? 'suburban_courier'
              : 'nationwide_courier'
        );
      }
    }
  };

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    const dist = divisionObj.districts.find((d) => d.name === nextDistrict);
    if (dist) {
      setArea(dist.areas[0] ?? '');
      if (deliveryMethod !== 'store_pickup') {
        setDeliveryMethod(
          dist.tier === 'dhaka_metro'
            ? 'dhaka_express'
            : dist.tier === 'dhaka_suburban'
              ? 'suburban_courier'
              : 'nationwide_courier'
        );
      }
    }
  };

  const deliveryMeta = calculateDeliveryFee(district, deliveryMethod, subtotal);
  const discountAmount = appliedCoupon?.discountAmount ?? 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryMeta.fee);

  const handleApplyCoupon = async () => {
    setCouponError(null);
    if (!couponInput.trim()) return;
    try {
      const res = await apiRequest<{
        code: string;
        discountAmount: number;
        description: string;
      }>('/products/validate-coupon', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      setAppliedCoupon({ code: res.code, discountAmount: res.discountAmount });
      pushToast(`Coupon ${res.code} applied: ${res.description}`);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err instanceof Error ? err.message : 'Invalid coupon');
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!isValidBDMobile(customerPhone)) {
      setFormError(
        'Please enter a valid Bangladesh mobile number (e.g. +8801712345678 or 01712345678).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ order: Order }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          customerPhone: normalizeBDMobile(customerPhone),
          division,
          district,
          area,
          address: address.trim(),
          deliveryMethod,
          paymentMethod,
          couponCode: appliedCoupon?.code ?? null,
          notes: notes.trim(),
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      await clearCart();
      pushToast(`Order ${res.order.orderNumber} placed successfully!`);
      navigate(`/order-confirmation/${res.order.orderNumber}`, { state: { order: res.order } });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not complete your order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <EmptyState
          title="No Items Ready for Checkout"
          description="Add products to your cart before proceeding to checkout."
          actionLabel="Explore Products"
          actionTo="/products"
        />
      </div>
    );
  }

  const phoneValid = isValidBDMobile(customerPhone);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Breadcrumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />

      <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#111827]">
        NumanX Express Checkout
      </h1>
      <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
        Fast Dhaka Metro courier, nationwide delivery across 8 divisions, and Cash on Delivery.
      </p>

      <form onSubmit={handleSubmitOrder} className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {formError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
              {formError}
            </div>
          )}

          {/* Customer Contact */}
          <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#111827] flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#0062FF]" />
              <span>1. Customer Contact Details</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Tanvir Ahmed"
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Bangladesh Mobile Number (+880) *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+8801712345678 or 01712345678"
                  className={`w-full rounded-xl border bg-[#F7F8FA] px-3.5 py-2.5 text-sm font-mono focus:bg-white focus:outline-none ${
                    customerPhone.length > 5 && !phoneValid
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-zinc-200 focus:border-[#0062FF]'
                  }`}
                />
                <p className="mt-1.5 text-[11px] text-zinc-500">
                  Valid Bangladeshi operator prefixes: 013–019.{' '}
                  {phoneValid && (
                    <span className="font-semibold text-emerald-700">
                      Normalized: {normalizeBDMobile(customerPhone)}
                    </span>
                  )}
                </p>
              </div>
            </div>
          </section>

          {/* Delivery Address */}
          <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#111827] flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#0062FF]" />
              <span>2. Delivery Address (Bangladesh)</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">Division *</label>
                <select
                  value={division}
                  onChange={(e) => handleDivisionChange(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
                >
                  {BANGLADESH_DIVISIONS.map((div) => (
                    <option key={div.name} value={div.name}>
                      {div.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">District *</label>
                <select
                  value={district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
                >
                  {divisionObj.districts.map((dist) => (
                    <option key={dist.name} value={dist.name}>
                      {dist.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Area / Thana *
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
                >
                  {districtObj.areas.map((ar) => (
                    <option key={ar} value={ar}>
                      {ar}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                House, Road, Flat / Landmark Address *
              </label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. House 24, Road 7, Block C, Near Banani Playground"
                className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <p className="text-xs font-bold text-zinc-700 mb-2.5 flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-[#0062FF]" /> Delivery Option
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'dhaka_express' as DeliveryMethod,
                    title: 'Dhaka Express Courier',
                    sub: '24–48h inside Dhaka • ৳60 (Free ৳50k+)',
                    disabled: districtObj.tier !== 'dhaka_metro',
                  },
                  {
                    id: 'suburban_courier' as DeliveryMethod,
                    title: 'Dhaka Sub-Urban (Gazipur/Narayanganj)',
                    sub: '1–3 days • ৳100 (Free ৳50k+)',
                    disabled: districtObj.tier !== 'dhaka_suburban',
                  },
                  {
                    id: 'nationwide_courier' as DeliveryMethod,
                    title: 'Nationwide Insured Courier',
                    sub: '2–5 days across BD • ৳130 (Free ৳50k+)',
                    disabled: districtObj.tier !== 'nationwide',
                  },
                  {
                    id: 'store_pickup' as DeliveryMethod,
                    title: 'Store Pickup (Free — Demo)',
                    sub: 'Dhaka, Chattogram, Sylhet, Rajshahi',
                    disabled: false,
                  },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-2.5 rounded-2xl border p-3.5 transition-colors ${
                      opt.disabled
                        ? 'opacity-45 bg-[#F7F8FA] border-zinc-200 cursor-not-allowed'
                        : deliveryMethod === opt.id
                          ? 'border-[#0062FF] bg-[#EEF4FF]/60 cursor-pointer'
                          : 'border-zinc-200 hover:border-zinc-300 cursor-pointer'
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      disabled={opt.disabled}
                      checked={deliveryMethod === opt.id}
                      onChange={() => setDeliveryMethod(opt.id)}
                      className="mt-1 text-[#0062FF]"
                    />
                    <div>
                      <p className="text-xs font-bold text-[#111827]">{opt.title}</p>
                      <p className="text-[11px] text-zinc-500">{opt.sub}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Payment Options */}
          <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#111827] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#0062FF]" />
              <span>3. Payment Method</span>
            </h2>

            <div className="space-y-3">
              <label
                className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-[#0062FF] bg-[#EEF4FF]/60'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 text-[#0062FF]"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#111827]">
                      Cash on Delivery (COD)
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      LIVE / AVAILABLE
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 mt-1">
                    Inspect sealed packaging and pay cash directly to our courier upon delivery.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-colors ${
                  paymentMethod === 'bkash_sandbox'
                    ? 'border-[#0062FF] bg-[#EEF4FF]/60'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'bkash_sandbox'}
                  onChange={() => setPaymentMethod('bkash_sandbox')}
                  className="mt-1 text-[#0062FF]"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#111827]">
                      bKash Checkout (Sandbox Integration)
                    </span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                      SANDBOX / PLACEHOLDER
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 mt-1">
                    Creates a structured bKash sandbox session reference for integration testing. No
                    real bKash charge occurs until live merchant credentials are configured.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-colors ${
                  paymentMethod === 'nagad_sandbox'
                    ? 'border-[#0062FF] bg-[#EEF4FF]/60'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'nagad_sandbox'}
                  onChange={() => setPaymentMethod('nagad_sandbox')}
                  className="mt-1 text-[#0062FF]"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#111827]">
                      Nagad Payment Gateway (Sandbox Integration)
                    </span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                      SANDBOX / PLACEHOLDER
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 mt-1">
                    Creates a Nagad PGW sandbox reference for test authorization. No real funds are
                    processed without live merchant credentials.
                  </p>
                </div>
              </label>
            </div>

            {paymentMethod !== 'cod' && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                <div>
                  <strong>Sandbox Notice:</strong> Live MFS merchant credentials are not configured.
                  Placing this order creates an explicit <code>sandbox_awaiting</code> test session.
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Call before arriving, deliver after 3 PM"
                className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
              />
            </div>
          </section>
        </div>

        {/* Summary Panel */}
        <aside className="lg:col-span-4 rounded-3xl border border-zinc-200/90 bg-white p-6 space-y-4 sticky top-20">
          <h2 className="text-base font-extrabold text-[#111827]">Order Summary</h2>
          <div className="divide-y divide-zinc-100 max-h-64 overflow-y-auto nx-scroll pr-1">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center gap-3 py-2.5">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-12 w-12 rounded-xl bg-[#F7F8FA] object-contain p-1.5 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#111827] line-clamp-1">{item.name}</p>
                  <p className="text-[11px] text-zinc-500">
                    Qty: {item.quantity} × {formatBDT(item.unitPrice)}
                  </p>
                </div>
                <span className="text-xs font-bold font-mono text-[#111827]">
                  {formatBDT(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-zinc-100 pt-3 space-y-2">
            <label className="block text-xs font-bold text-zinc-700 flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-[#0062FF]" /> Promo Code (Try: TECHFEST500)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Enter promo code"
                className="flex-1 rounded-full border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2 text-xs uppercase focus:border-[#0062FF] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="rounded-full border border-zinc-300 px-4 py-2 text-xs font-bold text-[#111827] hover:border-[#0062FF] hover:text-[#0062FF] cursor-pointer"
              >
                Apply
              </button>
            </div>
            {couponError && <p className="text-xs text-rose-600">{couponError}</p>}
            {appliedCoupon && (
              <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {appliedCoupon.code} applied (-{formatBDT(appliedCoupon.discountAmount)})
              </p>
            )}
          </div>

          <div className="space-y-2 border-t border-zinc-100 pt-3 text-sm">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span className="font-mono font-semibold text-[#111827]">{formatBDT(subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>{deliveryMeta.label}</span>
              <span className="font-mono font-semibold text-[#111827]">
                {deliveryMeta.fee === 0 ? 'Free' : formatBDT(deliveryMeta.fee)}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Promo Discount</span>
                <span className="font-mono">-{formatBDT(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline border-t border-zinc-200 pt-3">
              <span className="text-base font-extrabold text-[#111827]">Total Payable</span>
              <span className="text-2xl font-extrabold text-[#0062FF] font-mono">
                {formatBDT(grandTotal)}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500">Estimated Delivery: {deliveryMeta.eta}</p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#0062FF] py-3.5 text-sm font-bold text-white hover:bg-[#004ED6] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting
              ? 'Placing Order...'
              : paymentMethod === 'cod'
                ? 'Confirm Order (Cash on Delivery)'
                : 'Place Order & Open Sandbox Payment'}
          </button>
        </aside>
      </form>
    </div>
  );
}
