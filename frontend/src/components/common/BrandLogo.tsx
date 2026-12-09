import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  to?: string;
  showTagline?: boolean;
}

/**
 * Typography-driven NumanX brand mark featuring a distinctive dual-stroke geometric X.
 */
export function BrandLogo({
  variant = 'light',
  size = 'md',
  to = '/',
  showTagline = true,
}: BrandLogoProps) {
  const isDark = variant === 'dark';
  const markSize =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-8 w-8 sm:h-9 sm:w-9';
  const wordSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-[19px] sm:text-[22px]';
  const xGlyphSize =
    size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-[17px] w-[17px] sm:h-[19px] sm:w-[19px]';

  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0062FF] rounded-lg"
      aria-label="NumanX — Upgrade Your Tech Life."
    >
      {/* Precision Emblem */}
      <div
        className={`${markSize} rounded-[10px] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.03] ${
          isDark
            ? 'bg-white/10 border border-white/15'
            : 'bg-[#111827] shadow-xs'
        }`}
      >
        <svg viewBox="0 0 28 28" fill="none" className="h-[68%] w-[68%]" aria-hidden="true">
          <path
            d="M5.5 5.5L22.5 22.5"
            stroke="#FFFFFF"
            strokeWidth="2.9"
            strokeLinecap="round"
          />
          <path
            d="M22.5 5.5L15.6 12.4"
            stroke="#0062FF"
            strokeWidth="3.1"
            strokeLinecap="round"
          />
          <path
            d="M12.4 15.6L5.5 22.5"
            stroke="#0062FF"
            strokeWidth="3.1"
            strokeLinecap="round"
          />
          <circle cx="22.5" cy="5.5" r="2" fill="#3B82F6" />
        </svg>
      </div>

      {/* Typography Wordmark + Visually Distinctive X */}
      <div className="leading-none">
        <div className="flex items-center">
          <span
            className={`${wordSize} font-extrabold tracking-[-0.035em] font-display ${
              isDark ? 'text-white' : 'text-[#111827]'
            }`}
          >
            Numan
          </span>
          <span className="inline-flex items-center ml-[1px]" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none" className={xGlyphSize}>
              <path
                d="M3 3.5L17 16.5"
                stroke={isDark ? '#FFFFFF' : '#111827'}
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M17 3.5L11.4 8.7"
                stroke="#0062FF"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M8.6 11.3L3 16.5"
                stroke="#0062FF"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="sr-only">X</span>
        </div>
        {showTagline && (
          <p
            className={`hidden sm:block text-[9.5px] font-semibold tracking-[0.11em] uppercase mt-1 ${
              isDark ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            Upgrade Your Tech Life.
          </p>
        )}
      </div>
    </Link>
  );
}
