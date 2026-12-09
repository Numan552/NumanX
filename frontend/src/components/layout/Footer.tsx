import { Link } from 'react-router-dom';
import { PhoneCall, Mail, MapPin, ShieldCheck, Truck, CreditCard, Clock } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { DEMO_CONTACT, SHOWROOM_BRANCHES } from '../../data/bangladeshLocations';

export function Footer() {
  return (
    <footer className="bg-[#111827] text-zinc-300 border-t border-zinc-800 mt-16">
      <div className="mx-auto max-w-7xl px-4 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand & Demo Contact */}
        <div className="space-y-4">
          <BrandLogo variant="dark" />
          <p className="text-xs leading-relaxed text-zinc-400">
            Minimalist Bangladeshi technology e-commerce demo storefront showcasing laptops, custom
            builds, displays, smartphones, and workspace gear.
          </p>
          <div className="space-y-2.5 pt-1">
            <a
              href={DEMO_CONTACT.phoneHref}
              className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-white/5 p-3.5 hover:border-[#0062FF] transition-colors"
            >
              <div className="rounded-xl bg-[#0062FF]/20 p-2 text-[#60A5FA]">
                <PhoneCall className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Support Hours: {DEMO_CONTACT.hours}
                </p>
                <p className="text-sm font-bold text-white">{DEMO_CONTACT.phone}</p>
              </div>
            </a>
            <a
              href={DEMO_CONTACT.emailHref}
              className="flex items-center gap-2 text-xs text-zinc-300 hover:text-white transition-colors"
            >
              <Mail className="h-4 w-4 text-[#60A5FA] shrink-0" />
              <span>{DEMO_CONTACT.email}</span>
            </a>
            <p className="text-[11px] text-zinc-500">
              Demo/portfolio contact details only — not a live storefront or support desk.
            </p>
          </div>
        </div>

        {/* Categories */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
            Departments
          </h4>
          <ul className="space-y-2.5 text-xs">
            {[
              ['Desktop & Laptop', '/category/desktop-laptop'],
              ['Laptops', '/category/laptop'],
              ['Custom Desktop PC', '/category/desktop-pc'],
              ['PC Components', '/category/components'],
              ['Pro & Gaming Monitors', '/category/monitor'],
              ['Smartphones & Tablets', '/category/smartphone'],
              ['Gaming Gear', '/category/gaming'],
              ['Networking & Routers', '/category/networking'],
            ].map(([label, to]) => (
              <li key={to}>
                <Link to={to} className="text-zinc-400 hover:text-white transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Care & Policies */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
            Customer Care
          </h4>
          <ul className="space-y-2.5 text-xs">
            {[
              ['Track Your Order', '/track-order'],
              ['Compare Products', '/compare'],
              ['Contact Us (Demo)', '/contact'],
              ['About NumanX', '/info/about'],
              ['0% EMI & Financing Terms', '/info/emi'],
              ['Official Warranty Policy', '/info/warranty'],
              ['Dhaka & Nationwide Delivery', '/info/delivery'],
              ['My Account & Orders', '/account'],
            ].map(([label, to]) => (
              <li key={to}>
                <Link to={to} className="text-zinc-400 hover:text-white transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Demo Showroom Locations */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
            Demo Showroom Locations
          </h4>
          <div className="space-y-3 text-xs text-zinc-400">
            <ul className="space-y-2">
              {SHOWROOM_BRANCHES.map((loc) => (
                <li key={loc.city} className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#0062FF] shrink-0" />
                  <span className="font-semibold text-zinc-200">{loc.city}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] leading-relaxed text-zinc-500">
              Portfolio city placeholders only — no physical showrooms or street branches exist.
            </p>
            <div className="flex flex-col gap-1.5 pt-1">
              <Link
                to="/info/showrooms"
                className="inline-block text-[#60A5FA] hover:text-white font-semibold transition-colors"
              >
                View Demo Showroom Locations →
              </Link>
              <Link
                to="/contact"
                className="inline-block text-zinc-300 hover:text-white font-medium transition-colors"
              >
                Demo Contact Details →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Payment & Copyright Strip */}
      <div className="border-t border-zinc-800/80 bg-black/25">
        <div className="mx-auto max-w-7xl px-4 py-5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <p>© {new Date().getFullYear()} NumanX Demo Project. Upgrade Your Tech Life.</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-white/5 px-3 py-1 font-medium text-zinc-200">
              <Truck className="h-3.5 w-3.5 text-emerald-400" /> Cash on Delivery
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-white/5 px-3 py-1 font-medium text-zinc-300">
              bKash (Sandbox Ready)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-white/5 px-3 py-1 font-medium text-zinc-300">
              Nagad (Sandbox Ready)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-white/5 px-3 py-1 font-medium text-zinc-200">
              <CreditCard className="h-3.5 w-3.5 text-[#60A5FA]" /> 0% EMI
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-white/5 px-3 py-1 font-medium text-zinc-200">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Official Warranty
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
