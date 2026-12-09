import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { BrandLogo } from '../components/common/BrandLogo';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { pushToast } = useCart();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const performLogin = async (targetEmail: string, targetPass: string) => {
    setError(null);
    setLoading(true);
    try {
      const user = await login(targetEmail, targetPass);
      pushToast(`Welcome back, ${user.name}!`);
      navigate(user.role === 'admin' ? '/admin' : '/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(email.trim(), password);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl border border-zinc-200/90 bg-white p-7 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <h1 className="text-xl font-extrabold text-[#111827] pt-3">Sign in to NumanX</h1>
          <p className="text-xs text-zinc-500">
            Access saved carts, wishlists, order history, and express checkout.
          </p>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rafiq@example.com"
              className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#0062FF] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0062FF] py-3 text-sm font-bold text-white hover:bg-[#004ED6] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        {import.meta.env.DEV && (
          <div className="rounded-2xl border border-zinc-200 bg-[#F7F8FA] p-4 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Preserved Demo Accounts (Dev Only)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => performLogin('rafiq@example.com', 'Customer@1234')}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-[#111827] hover:border-[#0062FF] hover:text-[#0062FF] cursor-pointer"
              >
                <User className="h-3.5 w-3.5 text-[#0062FF]" /> Demo Customer
              </button>
              <button
                type="button"
                onClick={() => performLogin('admin@novatechbd.com', 'Admin@1234')}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-[#111827] hover:border-[#0062FF] hover:text-[#0062FF] cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#0062FF]" /> Demo Admin
              </button>
            </div>
          </div>
        )}

        <p className="text-center text-xs text-zinc-600">
          New to NumanX?{' '}
          <Link to="/register" className="font-bold text-[#0062FF] hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}
