import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { BANGLADESH_DIVISIONS } from '../data/bangladeshLocations';
import { isValidBDMobile, normalizeBDMobile } from '../utils/format';
import { BrandLogo } from '../components/common/BrandLogo';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { pushToast } = useCart();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+8801');
  const [password, setPassword] = useState('');
  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [area, setArea] = useState('Dhanmondi');
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const divObj = BANGLADESH_DIVISIONS.find((d) => d.name === division) ?? BANGLADESH_DIVISIONS[0];
  const distObj = divObj.districts.find((d) => d.name === district) ?? divObj.districts[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidBDMobile(phone)) {
      setError('Enter a valid Bangladesh mobile number (+8801XXXXXXXXX or 01XXXXXXXXX).');
      return;
    }

    setLoading(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        phone: normalizeBDMobile(phone),
        password,
        division,
        district,
        area,
        address: address.trim(),
      });
      pushToast(`Account created! Welcome to NumanX, ${user.name}.`);
      navigate('/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <div className="rounded-3xl border border-zinc-200/90 bg-white p-7 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <h1 className="text-xl font-extrabold text-[#111827] pt-3">Create Your NumanX Account</h1>
          <p className="text-xs text-zinc-500">
            Save your Bangladesh delivery address and track orders seamlessly.
          </p>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Farhan Sadik"
                className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                BD Mobile (+880) *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+8801712345678"
                className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm font-mono focus:border-[#0062FF] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Password (min 6 characters) *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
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
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">Street Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Flat"
                className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0062FF] py-3 text-sm font-bold text-white hover:bg-[#004ED6] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
          </button>
        </form>

        <p className="text-center text-xs text-zinc-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#0062FF] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
