import { useState, useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  CreditCard,
  Headphones,
  GitCompareArrows,
  Search,
  Sparkles,
  ArrowRight,
  MailCheck,
  Tag,
  Clock,
  Award,
  ThumbsUp,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import type { Category, Product } from '../types';
import { ProductCard } from '../components/common/ProductCard';
import { ProductGridSkeleton } from '../components/common/LoadingSkeleton';
import { useCart } from '../context/CartContext';
import { DEMO_CONTACT } from '../data/bangladeshLocations';

interface HeroSlide {
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaTo: string;
  secondaryLabel: string;
  secondaryTo: string;
  image: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    badge: 'NUMANX • UPGRADE YOUR TECH LIFE.',
    title: 'Precision Laptops & Studio Workstations',
    subtitle:
      'Discover Apple M3/M4, ASUS ROG, Lenovo OLED & Dell XPS with instant Cash Discount savings and 0% EMI up to 12 months.',
    ctaLabel: 'Shop Laptops',
    ctaTo: '/category/laptop',
    secondaryLabel: 'Desktop & Laptop',
    secondaryTo: '/category/desktop-laptop',
    image: '/images/hero-workstation.jpg',
  },
  {
    badge: 'CUSTOM BUILDS & RTX 40 SERIES',
    title: 'Engineered for Pure Frame Rates',
    subtitle:
      'Burn-in tested Ryzen AM5 & RTX 4060/4070 Super systems, high-refresh IPS displays, and pro esports peripherals.',
    ctaLabel: 'Explore Gaming',
    ctaTo: '/category/gaming',
    secondaryLabel: 'Shop Components',
    secondaryTo: '/category/components',
    image: '/images/hero-gaming.jpg',
  },
  {
    badge: 'FLAGSHIP MOBILITY',
    title: 'Smartphones, Tablets & Spatial Audio',
    subtitle:
      'Official Galaxy S24 Ultra, iPhone 16 Pro, iPad Air M2 & Sony ANC audio delivered across Dhaka in 24–48 hours.',
    ctaLabel: 'Shop Smartphones',
    ctaTo: '/category/smartphone',
    secondaryLabel: 'View Offers',
    secondaryTo: '/products?section=offers',
    image: '/images/hero-smartphone.jpg',
  },
];

const SHOWCASE_BRANDS = [
  { name: 'Apple', tagline: 'Mac & iPhone' },
  { name: 'ASUS', tagline: 'ROG & Zenbook' },
  { name: 'Lenovo', tagline: 'IdeaPad & Legion' },
  { name: 'HP', tagline: 'Victus & ProOne' },
  { name: 'Dell', tagline: 'XPS & UltraSharp' },
  { name: 'MSI', tagline: 'GPUs & Monitors' },
  { name: 'Samsung', tagline: 'Galaxy & SSDs' },
  { name: 'Xiaomi', tagline: 'Phones & Pads' },
  { name: 'Logitech', tagline: 'Pro Peripherals' },
  { name: 'TP-Link', tagline: 'Wi-Fi 6 & Mesh' },
  { name: 'Sony', tagline: 'PS5 & Alpha' },
  { name: 'Canon', tagline: 'EOS Mirrorless' },
];

interface ProductSections {
  featured: Product[];
  latest: Product[];
  bestselling: Product[];
  specialOffers: Product[];
  recommended: Product[];
}

export function HomePage() {
  const { categories } = useOutletContext<{ categories: Category[] }>();
  const { pushToast } = useCart();

  const [slideIdx, setSlideIdx] = useState(0);
  const [sections, setSections] = useState<ProductSections | null>(null);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);
  const [newsletterMsg, setNewsletterMsg] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<ProductSections>('/products/sections')
      .then((data) => setSections(data))
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNews(true);
    try {
      const res = await apiRequest<{ message: string }>('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
      setNewsletterMsg(res.message);
      pushToast(res.message, 'success');
      setNewsletterEmail('');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Subscription failed', 'error');
    } finally {
      setSubmittingNews(false);
    }
  };

  const activeSlide = HERO_SLIDES[slideIdx];

  return (
    <div className="pb-10">
      {/* 1. Minimalist Hero Banner + Quick Action Trio */}
      <section className="mx-auto max-w-7xl px-4 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Primary Hero Showcase */}
          <div className="lg:col-span-9 relative overflow-hidden rounded-3xl border border-zinc-200 bg-[#111827] min-h-[360px] sm:min-h-[430px] flex items-center">
            <img
              src={activeSlide.image}
              alt={activeSlide.title}
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#111827]/95 via-[#111827]/75 to-[#111827]/20" />

            <div className="relative z-10 max-w-xl p-7 sm:p-12 space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[10.5px] font-bold tracking-[0.12em] text-white uppercase backdrop-blur-xs">
                <Sparkles className="h-3 w-3 text-[#0062FF]" />
                {activeSlide.badge}
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-[1.12] tracking-tight">
                {activeSlide.title}
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-lg">
                {activeSlide.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={activeSlide.ctaTo}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0062FF] px-6 py-3 text-sm font-bold text-white hover:bg-[#004ED6] transition-colors"
                >
                  <span>{activeSlide.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={activeSlide.secondaryTo}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/20 transition-colors"
                >
                  {activeSlide.secondaryLabel}
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              aria-label="Previous slide"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/45 p-2 text-white hover:bg-[#0062FF] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Next slide"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/45 p-2 text-white hover:bg-[#0062FF] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="absolute bottom-5 left-7 sm:left-12 z-20 flex items-center gap-2">
              {HERO_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? 'w-8 bg-[#0062FF]' : 'w-2 bg-white/35 hover:bg-white/65'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Minimalist Side Utility Cards */}
          <div className="lg:col-span-3 flex flex-col gap-3.5">
            <Link
              to="/compare"
              className="flex-1 rounded-2xl border border-zinc-200 bg-white p-5 hover:border-[#0062FF] hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#0062FF]">
                    Precision Tool
                  </span>
                  <h2 className="text-base font-extrabold text-[#111827] mt-1">
                    Compare Specs
                  </h2>
                </div>
                <div className="rounded-xl bg-[#EEF4FF] p-2.5 text-[#0062FF] group-hover:bg-[#0062FF] group-hover:text-white transition-colors">
                  <GitCompareArrows className="h-4 w-4" />
                </div>
              </div>
              <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
                Evaluate up to 4 laptops, monitors, or GPUs side by side.
              </p>
              <span className="mt-3 text-xs font-bold text-[#111827] group-hover:text-[#0062FF] inline-flex items-center gap-1 transition-colors">
                Open Comparison <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              to="/products?section=offers"
              className="flex-1 rounded-2xl border border-zinc-200 bg-white p-5 hover:border-[#0062FF] hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#0062FF]">
                    Cash Discounts
                  </span>
                  <h2 className="text-base font-extrabold text-[#111827] mt-1">
                    Save Up to ৳12,000
                  </h2>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] p-2.5 text-[#111827] group-hover:bg-[#0062FF] group-hover:text-white transition-colors">
                  <Tag className="h-4 w-4" />
                </div>
              </div>
              <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
                Apply promo <code className="font-mono font-bold text-[#0062FF]">TECHFEST500</code>{' '}
                at checkout for instant savings.
              </p>
              <span className="mt-3 text-xs font-bold text-[#111827] group-hover:text-[#0062FF] inline-flex items-center gap-1 transition-colors">
                View All Offers <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              to="/track-order"
              className="rounded-2xl border border-zinc-200 bg-white p-4 hover:border-[#0062FF] hover:shadow-md transition-all flex items-center justify-between gap-3 group"
            >
              <div>
                <h2 className="text-sm font-extrabold text-[#111827]">Track Your Order</h2>
                <p className="text-xs text-zinc-500">Real-time Dhaka &amp; courier status</p>
              </div>
              <div className="rounded-xl bg-[#F7F8FA] p-2.5 text-zinc-700 group-hover:text-[#0062FF] transition-colors">
                <Search className="h-4 w-4" />
              </div>
            </Link>
          </div>
        </div>

        {/* 2. Clean Service Highlights */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              icon: Truck,
              title: 'Dhaka 24h & Nationwide',
              desc: '৳60 Dhaka Metro • Free ৳50,000+',
            },
            {
              icon: CreditCard,
              title: '0% EMI & Cash on Delivery',
              desc: 'Flexible payments across BD',
            },
            {
              icon: ShieldCheck,
              title: 'Official Brand Warranty',
              desc: '100% authentic distributor units',
            },
            {
              icon: Headphones,
              title: 'Demo Tech Support',
              desc: `${DEMO_CONTACT.phone} • ${DEMO_CONTACT.hours}`,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3.5 rounded-2xl border border-zinc-200/80 bg-white p-4"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#0062FF] shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#111827]">{item.title}</h3>
                  <p className="text-[11px] text-zinc-500">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Categories Showcase */}
      <section className="mx-auto max-w-7xl px-4 mt-14">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0062FF]">
              Browse Departments
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] mt-1">
              Explore All 13 Categories
            </h2>
          </div>
          <Link
            to="/products"
            className="text-xs sm:text-sm font-semibold text-[#111827] hover:text-[#0062FF] inline-flex items-center gap-1 transition-colors"
          >
            Full Catalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group flex flex-col items-center rounded-2xl border border-zinc-200/90 bg-white p-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0062FF] hover:shadow-md"
            >
              <div className="mb-3 h-16 w-16 rounded-xl bg-[#F7F8FA] p-2.5 flex items-center justify-center">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-110"
                />
              </div>
              <h3 className="text-xs font-bold text-[#111827] group-hover:text-[#0062FF] line-clamp-1 transition-colors">
                {cat.name}
              </h3>
              <span className="mt-0.5 text-[10.5px] font-medium text-zinc-400">
                {cat.productCount} Items
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Product Collections */}
      {loading || !sections ? (
        <section className="mx-auto max-w-7xl px-4 mt-14">
          <ProductGridSkeleton count={8} />
        </section>
      ) : (
        <>
          {/* 4. Featured Products */}
          <ProductSectionBlock
            title="Featured Hardware"
            subtitle="Curated flagship laptops, custom workstations, GPUs, and displays"
            badge="Curated Pick"
            icon={<Sparkles className="h-3.5 w-3.5 text-[#0062FF]" />}
            viewAllTo="/products?section=featured"
            products={sections.featured}
          />

          {/* 5. Minimalist Promotional Offer Strip */}
          <section className="mx-auto max-w-7xl px-4 mt-14">
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-2xs">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6 pb-5 border-b border-zinc-100">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-3 py-1 text-[11px] font-bold text-[#0062FF] uppercase tracking-wider">
                    <Tag className="h-3 w-3" /> Cash Discount Offers
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] mt-2">
                    Special Offers &amp; Instant Savings
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                    Save immediately on cash &amp; online checkout across Bangladesh
                  </p>
                </div>
                <Link
                  to="/products?section=offers"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0062FF] transition-colors"
                >
                  View All Deals <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {sections.specialOffers.slice(0, 4).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>

          {/* 6. Latest Arrivals */}
          <ProductSectionBlock
            title="Latest Arrivals"
            subtitle="Newly added computing releases and featured tech hardware"
            badge="Just Landed"
            icon={<Clock className="h-3.5 w-3.5 text-[#0062FF]" />}
            viewAllTo="/products?sort=newest"
            products={sections.latest}
          />

          {/* 7. Best-Selling Products */}
          <ProductSectionBlock
            title="Best-Selling Products"
            subtitle="Most trusted laptops, NVMe storage, routers, and office printers"
            badge="Top Volume"
            icon={<Award className="h-3.5 w-3.5 text-[#0062FF]" />}
            viewAllTo="/products?sort=popular"
            products={sections.bestselling}
          />

          {/* 8. Recommended */}
          <ProductSectionBlock
            title="Recommended For You"
            subtitle="Highest-rated gear reviewed by engineers, designers, and gamers"
            badge="Top Rated"
            icon={<ThumbsUp className="h-3.5 w-3.5 text-[#0062FF]" />}
            viewAllTo="/products?sort=rating"
            products={sections.recommended}
          />
        </>
      )}

      {/* 9. Official Brand Partners */}
      <section className="mx-auto max-w-7xl px-4 mt-14">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0062FF]">
              Authorized Lineup
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] mt-1">
              Shop By Brand
            </h2>
          </div>
          <Link
            to="/products"
            className="text-xs font-bold text-[#111827] hover:text-[#0062FF] inline-flex items-center gap-1"
          >
            All Brands <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {SHOWCASE_BRANDS.map((brand) => (
            <Link
              key={brand.name}
              to={`/products?brand=${encodeURIComponent(brand.name)}`}
              className="group rounded-2xl border border-zinc-200/90 bg-white px-4 py-4 text-center hover:border-[#0062FF] hover:shadow-sm transition-all"
            >
              <p className="text-base font-extrabold tracking-tight text-[#111827] group-hover:text-[#0062FF] transition-colors">
                {brand.name}
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">{brand.tagline}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 10. Minimalist Newsletter Subscription */}
      <section className="mx-auto max-w-7xl px-4 mt-14">
        <div className="rounded-3xl bg-[#111827] p-7 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold text-zinc-200 uppercase tracking-wider">
              <MailCheck className="h-3.5 w-3.5 text-[#0062FF]" /> NumanX Dispatch
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Upgrade Your Tech Life. Stay Ahead.
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Subscribe for new hardware drops, GPU restock alerts, and seasonal voucher codes.
            </p>
          </div>

          <div className="w-full lg:w-auto lg:min-w-[420px]">
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-full border border-zinc-700 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-zinc-400 focus:border-[#0062FF] focus:bg-white/15 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submittingNews}
                className="rounded-full bg-[#0062FF] px-7 py-3 text-sm font-bold text-white hover:bg-[#004ED6] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
              >
                {submittingNews ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
            {newsletterMsg && (
              <p className="mt-2.5 text-xs font-medium text-emerald-400">{newsletterMsg}</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductSectionBlock({
  title,
  subtitle,
  badge,
  icon,
  viewAllTo,
  products,
}: {
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ReactNode;
  viewAllTo: string;
  products: Product[];
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 mt-14">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0062FF]">
            {icon}
            {badge}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] mt-1">{title}</h2>
          <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">{subtitle}</p>
        </div>
        <Link
          to={viewAllTo}
          className="text-xs sm:text-sm font-semibold text-[#111827] hover:text-[#0062FF] inline-flex items-center gap-1 transition-colors"
        >
          View All <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {products.slice(0, 8).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
