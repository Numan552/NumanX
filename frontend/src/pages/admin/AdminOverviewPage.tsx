import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Banknote,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { apiRequest } from '../../services/api';
import { displayBrand, formatBDT } from '../../utils/format';

interface DashboardData {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    deliveredOrders: number;
    totalCustomers: number;
    totalProducts: number;
    lowStockCount: number;
    outOfStockCount: number;
  };
  charts: {
    revenueTrend: Array<{ date: string; revenue: number; orders: number }>;
    categoryBreakdown: Array<{ category: string; revenue: number; units: number }>;
    paymentMix: Array<{ method: string; count: number; amount: number }>;
  };
  topProducts: Array<{
    id: number;
    name: string;
    sku: string;
    brand: string;
    price: number;
    discount_price: number | null;
    stock: number;
    sold_count: number;
  }>;
  recentOrders: Array<{
    id: number;
    order_number: string;
    customer_name: string;
    district: string;
    total: number;
    payment_method: string;
    order_status: string;
    created_at: string;
  }>;
}

const PIE_COLORS = ['#0062FF', '#111827', '#6B7280'];

export function AdminOverviewPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<DashboardData>('/admin/dashboard')
      .then((res) => setData(res))
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="rounded-2xl bg-white p-8 border border-zinc-200 text-sm text-zinc-500">
        Loading sales analytics...
      </div>
    );
  }

  const { kpis, charts, topProducts, recentOrders } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Total Revenue"
          value={formatBDT(kpis.totalRevenue)}
          sub={`${kpis.deliveredOrders} delivered orders`}
          icon={<Banknote className="h-5 w-5 text-[#0062FF]" />}
          accent="bg-[#EEF4FF]"
        />
        <KpiCard
          title="Total Orders"
          value={String(kpis.totalOrders)}
          sub={`${kpis.pendingOrders} awaiting action`}
          icon={<ShoppingBag className="h-5 w-5 text-[#111827]" />}
          accent="bg-[#F7F8FA]"
        />
        <KpiCard
          title="Total Customers"
          value={String(kpis.totalCustomers)}
          sub="Registered BD buyers"
          icon={<Users className="h-5 w-5 text-[#0062FF]" />}
          accent="bg-[#EEF4FF]"
        />
        <KpiCard
          title="Total Products"
          value={String(kpis.totalProducts)}
          sub={`${kpis.lowStockCount} low stock • ${kpis.outOfStockCount} out`}
          icon={<Package className="h-5 w-5 text-[#111827]" />}
          accent="bg-[#F7F8FA]"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl border border-zinc-200/90 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-extrabold text-[#111827] flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#0062FF]" /> Revenue Trend (BDT ৳)
              </h2>
              <p className="text-xs text-zinc-500">Daily order sales volume</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.revenueTrend}>
                <defs>
                  <linearGradient id="nxRevFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0062FF" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0062FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#6B7280" />
                <YAxis tick={{ fontSize: 11 }} stroke="#6B7280" />
                <Tooltip
                  formatter={(value: number) => [formatBDT(value), 'Revenue']}
                  contentStyle={{ borderRadius: '14px', borderColor: '#E5E7EB', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0062FF"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#nxRevFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-2xl border border-zinc-200/90 bg-white p-6">
          <h2 className="text-base font-extrabold text-[#111827] mb-1">
            Payment Method Mix
          </h2>
          <p className="text-xs text-zinc-500 mb-4">COD vs bKash Sandbox vs Nagad Sandbox</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.paymentMix}
                  dataKey="count"
                  nameKey="method"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {charts.paymentMix.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => [`${value} orders`, name]}
                  contentStyle={{ borderRadius: '14px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs pt-1">
            {charts.paymentMix.map((p, idx) => (
              <span key={p.method} className="inline-flex items-center gap-1.5 font-semibold text-zinc-700">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                {p.method}: {p.count}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200/90 bg-white p-6">
        <h2 className="text-base font-extrabold text-[#111827] mb-1">
          Sales by Category (৳)
        </h2>
        <p className="text-xs text-zinc-500 mb-4">Top-performing hardware categories</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.categoryBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="category" tick={{ fontSize: 11 }} stroke="#6B7280" />
              <YAxis tick={{ fontSize: 11 }} stroke="#6B7280" />
              <Tooltip
                formatter={(value: number) => [formatBDT(value), 'Category Sales']}
                contentStyle={{ borderRadius: '14px', fontSize: '12px' }}
              />
              <Bar dataKey="revenue" fill="#0062FF" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl border border-zinc-200/90 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-[#111827]">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-[#0062FF] hover:underline">
              Manage All Orders →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-zinc-200 text-left text-zinc-400 uppercase">
                  <th className="pb-2.5">Order #</th>
                  <th className="pb-2.5">Customer</th>
                  <th className="pb-2.5">District</th>
                  <th className="pb-2.5">Total</th>
                  <th className="pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 font-mono font-bold text-[#111827]">{o.order_number}</td>
                    <td className="py-2.5 text-zinc-700">{o.customer_name}</td>
                    <td className="py-2.5 text-zinc-500">{o.district}</td>
                    <td className="py-2.5 font-mono font-bold text-[#0062FF]">{formatBDT(o.total)}</td>
                    <td className="py-2.5">
                      <span className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#0062FF]">
                        {o.order_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-2xl border border-zinc-200/90 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-[#111827]">Top Selling SKUs</h2>
            <Link to="/admin/inventory" className="text-xs font-bold text-[#0062FF] hover:underline flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> Check Stock →
            </Link>
          </div>
          <div className="space-y-3">
            {topProducts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-zinc-100 bg-[#F7F8FA]/60 p-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111827] truncate">{p.name}</p>
                  <p className="text-[11px] text-zinc-500">
                    {displayBrand(p.brand)} • Sold: {p.sold_count} • Stock: {p.stock}
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-[#0062FF] shrink-0">
                  {formatBDT(p.discount_price ?? p.price)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  title,
  value,
  sub,
  icon,
  accent,
}: {
  title: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold text-zinc-500">{title}</p>
        <p className="mt-1 text-2xl font-extrabold font-mono text-[#111827]">{value}</p>
        <p className="mt-1 text-[11px] text-zinc-500">{sub}</p>
      </div>
      <div className={`rounded-xl p-2.5 ${accent}`}>{icon}</div>
    </div>
  );
}
