import { Link } from 'react-router-dom';
import { PhoneCall, MapPin, Truck, Sparkles } from 'lucide-react';
import { DEMO_CONTACT } from '../../data/bangladeshLocations';

export function TopAnnouncementBar() {
  return (
    <div className="bg-[#111827] text-zinc-300 text-[11.5px] border-b border-zinc-800">
      <div className="mx-auto max-w-7xl px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a
            href={DEMO_CONTACT.phoneHref}
            className="inline-flex items-center gap-1.5 font-medium text-white hover:text-[#60A5FA] transition-colors"
            title="Fictional demo contact number"
          >
            <PhoneCall className="h-3 w-3 text-[#0062FF]" />
            <span>{DEMO_CONTACT.phone}</span>
          </a>
          <span className="hidden md:inline-flex items-center gap-1.5 text-zinc-400">
            <Truck className="h-3 w-3 text-zinc-400" />
            <span>24h Dhaka Express &amp; Free Delivery on ৳50,000+</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/products?section=offers"
            className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#60A5FA] transition-colors"
          >
            <Sparkles className="h-3 w-3 text-[#0062FF]" />
            <span>Deals</span>
          </Link>
          <Link
            to="/info/showrooms"
            className="hidden sm:inline-flex items-center gap-1 text-zinc-300 hover:text-white transition-colors"
          >
            <MapPin className="h-3 w-3 text-zinc-400" />
            <span>Demo Locations</span>
          </Link>
          <Link
            to="/contact"
            className="hidden sm:inline-flex text-zinc-300 hover:text-white font-medium transition-colors"
          >
            Contact
          </Link>
          <Link to="/track-order" className="text-zinc-300 hover:text-white font-medium transition-colors">
            Track Order
          </Link>
        </div>
      </div>
    </div>
  );
}
