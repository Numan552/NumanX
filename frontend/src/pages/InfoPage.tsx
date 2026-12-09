import { useParams, Link } from 'react-router-dom';
import { MapPin, PhoneCall, Mail, Clock, ShieldCheck, CreditCard, Truck, Info } from 'lucide-react';
import { DEMO_CONTACT, SHOWROOM_BRANCHES } from '../data/bangladeshLocations';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface InfoPageProps {
  forcedTopic?: string;
}

function DemoNoticeBanner() {
  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-blue-200/80 bg-[#EEF4FF]/70 px-4 py-3 text-xs text-zinc-700">
      <Info className="h-4 w-4 text-[#0062FF] shrink-0 mt-0.5" />
      <p>
        <strong className="font-semibold text-[#111827]">Portfolio &amp; Demo Notice:</strong> All
        contact details and showroom locations shown on this site are fictional demo placeholders. No
        physical NumanX stores exist, and no live support desk is operated here.
      </p>
    </div>
  );
}

function DemoShowroomGrid() {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#111827]">Demo Showroom Locations</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Fictional city placeholders representing coverage regions in this demo project (no physical
          storefronts or street addresses).
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {SHOWROOM_BRANCHES.map((branch) => (
          <div
            key={branch.city}
            className="rounded-2xl border border-zinc-200 bg-[#F7F8FA] p-4 space-y-2"
          >
            <h3 className="text-base font-extrabold text-[#0062FF] flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0" /> {branch.city}
            </h3>
            <p className="text-xs text-zinc-600">{branch.note}</p>
            <div className="pt-1 space-y-1 text-xs text-zinc-600 border-t border-zinc-200/70">
              <p className="font-mono font-medium text-[#111827]">{branch.phone}</p>
              <p className="flex items-center gap-1.5 text-zinc-500">
                <Clock className="h-3.5 w-3.5 shrink-0" /> {branch.hours}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function DemoContactCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
      <a
        href={DEMO_CONTACT.phoneHref}
        className="rounded-2xl border border-zinc-200 bg-[#F7F8FA] p-4 hover:border-[#0062FF] transition-colors space-y-1.5"
      >
        <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
          <PhoneCall className="h-3.5 w-3.5 text-[#0062FF]" /> Demo Phone
        </p>
        <p className="text-sm font-bold font-mono text-[#111827]">{DEMO_CONTACT.phone}</p>
        <p className="text-[11px] text-zinc-500">Fictional contact number</p>
      </a>

      <a
        href={DEMO_CONTACT.emailHref}
        className="rounded-2xl border border-zinc-200 bg-[#F7F8FA] p-4 hover:border-[#0062FF] transition-colors space-y-1.5"
      >
        <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
          <Mail className="h-3.5 w-3.5 text-[#0062FF]" /> Demo Email
        </p>
        <p className="text-sm font-bold text-[#111827] break-all">{DEMO_CONTACT.email}</p>
        <p className="text-[11px] text-zinc-500">Reserved example.org/.example address</p>
      </a>

      <div className="rounded-2xl border border-zinc-200 bg-[#F7F8FA] p-4 space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[#0062FF]" /> Support Hours
        </p>
        <p className="text-sm font-bold text-[#111827]">{DEMO_CONTACT.hours}</p>
        <p className="text-[11px] text-zinc-500">Demo storefront schedule</p>
      </div>
    </div>
  );
}

export function InfoPage({ forcedTopic }: InfoPageProps) {
  const { topic } = useParams<{ topic: string }>();
  const activeTopic = forcedTopic ?? topic ?? 'about';

  if (activeTopic === 'showrooms') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        <Breadcrumbs items={[{ label: 'Demo Showroom Locations' }]} />
        <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Demo Showroom Locations
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Regional hub overview for the NumanX demo/portfolio storefront across Bangladesh.
            </p>
          </div>
          <DemoNoticeBanner />
          <DemoShowroomGrid />
          <div className="border-t border-zinc-100 pt-5 space-y-4">
            <h2 className="text-base font-extrabold text-[#111827]">Demo Contact Details</h2>
            <DemoContactCards />
          </div>
        </div>
      </div>
    );
  }

  if (activeTopic === 'contact') {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
        <Breadcrumbs items={[{ label: 'Contact (Demo)' }]} />
        <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="rounded-2xl bg-[#EEF4FF] p-3 text-[#0062FF]">
              <PhoneCall className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#111827]">
                Contact NumanX (Demo Project)
              </h1>
              <p className="text-sm text-zinc-500">
                Fictional contact details and portfolio hub overview.
              </p>
            </div>
          </div>

          <DemoNoticeBanner />

          <section className="space-y-3">
            <h2 className="text-base font-extrabold text-[#111827]">Demo Contact Details</h2>
            <DemoContactCards />
          </section>

          <div className="border-t border-zinc-100 pt-5">
            <DemoShowroomGrid />
          </div>

          <div className="border-t border-zinc-100 pt-4 flex flex-wrap gap-3">
            <Link
              to="/track-order"
              className="inline-flex rounded-full bg-[#0062FF] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#004ED6]"
            >
              Track a Demo Order →
            </Link>
            <Link
              to="/products"
              className="inline-flex rounded-full border border-zinc-200 px-6 py-2.5 text-xs font-bold text-[#111827] hover:border-[#0062FF] hover:text-[#0062FF]"
            >
              Browse Tech Catalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (activeTopic === 'about') {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
        <Breadcrumbs items={[{ label: 'About NumanX' }]} />
        <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="rounded-2xl bg-[#EEF4FF] p-3 text-[#0062FF]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#111827]">
                About NumanX — Upgrade Your Tech Life.
              </h1>
              <p className="text-sm text-zinc-500">
                Minimalist Bangladeshi technology e-commerce demo &amp; portfolio project.
              </p>
            </div>
          </div>

          <DemoNoticeBanner />

          <ul className="space-y-3 border-t border-zinc-100 pt-4 text-sm text-zinc-700">
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0062FF] shrink-0" />
              <span>
                NumanX is a full-stack portfolio e-commerce application designed for Bangladesh tech
                retail workflows across laptops, custom desktop hardware, monitors, smartphones,
                networking gear, and accessories.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0062FF] shrink-0" />
              <span>
                Features end-to-end BDT (৳) pricing, Bangladesh mobile number validation, division
                and district delivery estimates, side-by-side spec comparison, order tracking, and an
                admin operations console.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0062FF] shrink-0" />
              <span>
                All showroom mentions and contact details ({DEMO_CONTACT.phone},{' '}
                {DEMO_CONTACT.email}, Support Hours {DEMO_CONTACT.hours}) are fictional demo
                placeholders with no physical storefronts.
              </span>
            </li>
          </ul>

          <div className="border-t border-zinc-100 pt-5">
            <DemoShowroomGrid />
          </div>

          <div className="border-t border-zinc-100 pt-5 space-y-4">
            <h2 className="text-base font-extrabold text-[#111827]">Demo Contact Details</h2>
            <DemoContactCards />
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="inline-flex rounded-full bg-[#0062FF] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#004ED6]"
            >
              Browse Tech Catalog →
            </Link>
            <Link
              to="/contact"
              className="inline-flex rounded-full border border-zinc-200 px-6 py-2.5 text-xs font-bold text-[#111827] hover:border-[#0062FF] hover:text-[#0062FF]"
            >
              Contact Details (Demo)
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const contentMap: Record<
    string,
    { title: string; subtitle: string; points: string[]; icon: typeof ShieldCheck }
  > = {
    emi: {
      title: '0% EMI & Flexible Financing',
      subtitle: 'Split purchases above ৳5,000 across 3 to 12 monthly installments.',
      icon: CreditCard,
      points: [
        'Eligible on Regular Price across major Bangladeshi partner banks (demo policy view).',
        'Instant Cash Discount applies when paying via Cash on Delivery or full online checkout.',
        'Minimum qualifying purchase: ৳5,000.',
        `Questions about demo checkout workflows? Reach ${DEMO_CONTACT.email} or ${DEMO_CONTACT.phone} (${DEMO_CONTACT.hours}).`,
      ],
    },
    warranty: {
      title: 'Official Brand Warranty & Replacement Policy',
      subtitle: 'Demo warranty & DOA policy terms for catalog listings.',
      icon: ShieldCheck,
      points: [
        'Catalog products display official brand or authorized importer warranty coverage metadata.',
        '7-Day DOA (Dead on Arrival) replacement guarantee example for manufacturing defects with intact box & serial.',
        `Demo support contact: ${DEMO_CONTACT.phone} • ${DEMO_CONTACT.email} (${DEMO_CONTACT.hours}).`,
      ],
    },
    delivery: {
      title: 'Dhaka Express & Nationwide Bangladesh Delivery',
      subtitle: 'Insured courier dispatch to all 64 districts.',
      icon: Truck,
      points: [
        'Inside Dhaka Metro: 24–48 hours express rider delivery for flat ৳60.',
        'Dhaka Sub-Urban (Gazipur, Narayanganj, Savar): 1–3 business days for ৳100.',
        'Nationwide Courier (Chattogram, Sylhet, Rajshahi, Khulna, Rangpur, Barishal, Mymensingh): 2–5 business days for ৳130.',
        'Free Nationwide Delivery automatically unlocked on orders ৳50,000 and above.',
      ],
    },
  };

  const info = contentMap[activeTopic] ?? contentMap.warranty;
  const Icon = info.icon;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <Breadcrumbs items={[{ label: info.title }]} />
      <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3.5">
          <div className="rounded-2xl bg-[#EEF4FF] p-3 text-[#0062FF]">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#111827]">{info.title}</h1>
            <p className="text-sm text-zinc-500">{info.subtitle}</p>
          </div>
        </div>
        <ul className="space-y-3 border-t border-zinc-100 pt-4 text-sm text-zinc-700">
          {info.points.map((pt, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0062FF] shrink-0" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
        <div className="pt-2">
          <Link
            to="/products"
            className="inline-flex rounded-full bg-[#0062FF] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#004ED6]"
          >
            Browse Tech Catalog →
          </Link>
        </div>
      </div>
    </div>
  );
}
