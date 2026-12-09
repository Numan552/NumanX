import { formatBDT } from '../../utils/format';

interface PriceDisplayProps {
  price: number;
  discountPrice: number | null;
  size?: 'sm' | 'md' | 'lg';
  showCashLabel?: boolean;
}

export function PriceDisplay({
  price,
  discountPrice,
  size = 'md',
  showCashLabel = false,
}: PriceDisplayProps) {
  const hasDiscount = discountPrice !== null && discountPrice < price;
  const effective = hasDiscount ? discountPrice! : price;
  const savings = hasDiscount ? price - discountPrice! : 0;

  const mainClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl font-extrabold text-[#111827] font-mono tracking-tight'
      : size === 'sm'
        ? 'text-sm font-bold text-[#111827] font-mono'
        : 'text-[17px] font-extrabold text-[#111827] font-mono tracking-tight';

  return (
    <div className="space-y-0.5">
      {showCashLabel && hasDiscount && (
        <span className="inline-block text-[10.5px] font-bold uppercase tracking-wider text-[#0062FF]">
          Cash Discount Price
        </span>
      )}
      <div className="flex flex-wrap items-baseline gap-2">
        <span className={mainClass}>{formatBDT(effective)}</span>
        {hasDiscount && (
          <span className="text-xs font-medium text-zinc-400 line-through font-mono">
            {formatBDT(price)}
          </span>
        )}
      </div>
      {hasDiscount && size === 'lg' && (
        <p className="text-xs font-semibold text-emerald-700">
          Save {formatBDT(savings)} with instant cash or online checkout
        </p>
      )}
    </div>
  );
}
