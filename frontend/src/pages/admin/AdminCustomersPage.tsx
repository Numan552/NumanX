import { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { formatBDT } from '../../utils/format';

interface AdminCustomerRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  division: string;
  district: string;
  area: string;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

export function AdminCustomersPage() {
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ customers: AdminCustomerRow[] }>('/admin/customers')
      .then((res) => setCustomers(res.customers))
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold text-[#111827]">Customer Directory</h2>
        <p className="text-xs text-zinc-500">Registered NumanX accounts &amp; lifetime spend</p>
      </div>

      <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-zinc-200 text-left text-zinc-400 uppercase">
              <th className="pb-2.5">Name</th>
              <th className="pb-2.5">Email &amp; Phone</th>
              <th className="pb-2.5">Location</th>
              <th className="pb-2.5">Role</th>
              <th className="pb-2.5 text-center">Orders</th>
              <th className="pb-2.5 text-right">Total Spent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-zinc-400">
                  Loading customers...
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="hover:bg-[#F7F8FA]/70">
                  <td className="py-3 font-bold text-[#111827]">{c.name}</td>
                  <td className="py-3">
                    <p className="text-zinc-700">{c.email}</p>
                    <p className="font-mono text-[11px] text-zinc-500">{c.phone}</p>
                  </td>
                  <td className="py-3 text-zinc-600">
                    {c.area ? `${c.area}, ` : ''}
                    {c.district}, {c.division}
                  </td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        c.role === 'admin'
                          ? 'bg-[#EEF4FF] text-[#0062FF]'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {c.role}
                    </span>
                  </td>
                  <td className="py-3 text-center font-bold">{c.orderCount}</td>
                  <td className="py-3 text-right font-mono font-bold text-[#0062FF]">
                    {formatBDT(c.totalSpent)}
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
