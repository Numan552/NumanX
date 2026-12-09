import { Link, useNavigate } from 'react-router-dom';
import { Heart, GitCompareArrows, ShoppingCart, ArrowUpRight } from 'lucide-react';
import type { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { PriceDisplay } from './PriceDisplay';
import { RatingStars } from './RatingStars';
import { availabilityBadgeMeta, displayBrand, formatBDT } from '../../utils/format';

interface ProductCardProps {
  product: Product;
  view?: 'grid' | 'list';
}

export function ProductCard({ product, view = 'grid' }: ProductCardProps) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isCompared, toggleCompare } = useCompare();

  const wishlisted = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const outOfStock = product.availabilityStatus === 'out_of_stock' || product.stock <= 0;
  const savings =
    product.discountPrice && product.discountPrice < product.price
      ? product.price - product.discountPrice
      : 0;
  const stockBadge = availabilityBadgeMeta(product.availabilityStatus, product.stock);

  const handleBuyNow = async () => {
    const ok = await addToCart(product, 1, false);
    if (ok) {
      navigate('/checkout');
    }
  };

  if (view === 'list') {
    return (
      <article className="group flex flex-col sm:flex-row gap-5 rounded-2xl border border-zinc-200/90 bg-white p-5 transition-all duration-200 hover:border-zinc-300 hover:shadow-[0_12px_32px_-14px_rgba(17,24,39,0.12)]">
        <Link
          to={`/product/${product.slug}`}
          className="relative w-full sm:w-56 aspect-square sm:aspect-[4/3] shrink-0 overflow-hidden rounded-xl bg-[#F7F8FA] flex items-center justify-center p-4"
        >
          {savings > 0 && (
            <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-[#111827] px-2.5 py-0.5 text-[10.5px] font-bold text-white">
              Save {formatBDT(savings)}
            </span>
          )}
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                {displayBrand(product.brand)} • {product.categoryName}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${stockBadge.className}`}
              >
                {stockBadge.label}
              </span>
            </div>
            <Link
              to={`/product/${product.slug}`}
              className="text-base sm:text-lg font-bold text-[#111827] hover:text-[#0062FF] transition-colors line-clamp-2"
            >
              {product.name}
            </Link>
            <div className="mt-1.5">
              <RatingStars rating={product.ratingAvg} reviewCount={product.reviewCount} />
            </div>
            <ul className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-zinc-600">
              {product.shortSpecs.slice(0, 4).map((spec, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 rounded-full bg-[#0062FF] shrink-0" />
                  <span className="line-clamp-1">{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-3.5">
            <div>
              <PriceDisplay price={product.price} discountPrice={product.discountPrice} showCashLabel />
              {product.emiMonths > 0 && (
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  0% EMI from {formatBDT(Math.round(product.effectivePrice / product.emiMonths))}/mo
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`rounded-full border p-2.5 transition-colors cursor-pointer ${
                  wishlisted
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-[#111827]'
                }`}
                title="Add to Wishlist"
              >
                <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-500' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(product)}
                className={`rounded-full border p-2.5 transition-colors cursor-pointer ${
                  compared
                    ? 'border-[#0062FF] bg-[#EEF4FF] text-[#0062FF]'
                    : 'border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-[#111827]'
                }`}
                title="Compare Product"
              >
                <GitCompareArrows className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, 1, true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:border-[#0062FF] hover:text-[#0062FF] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Add to Cart
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="inline-flex items-center gap-1 rounded-full bg-[#0062FF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#004ED6] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <span>Buy Now</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col rounded-2xl border border-zinc-200/90 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_14px_34px_-14px_rgba(17,24,39,0.12)]">
      <div className="relative mb-3.5 aspect-square overflow-hidden rounded-xl bg-[#F7F8FA] p-4">
        {savings > 0 && (
          <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-[#111827] px-2.5 py-0.5 text-[10.5px] font-bold text-white">
            Save {formatBDT(savings)}
          </span>
        )}
        <span
          className={`absolute bottom-2.5 left-2.5 z-10 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${stockBadge.className}`}
        >
          {stockBadge.label}
        </span>

        <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label="Toggle wishlist"
            className={`rounded-full border p-1.5 backdrop-blur-xs transition-colors cursor-pointer ${
              wishlisted
                ? 'border-rose-200 bg-rose-50/95 text-rose-600'
                : 'border-zinc-200/90 bg-white/95 text-zinc-500 hover:border-zinc-300 hover:text-[#111827]'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${wishlisted ? 'fill-rose-500' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product)}
            aria-label="Add to compare"
            className={`rounded-full border p-1.5 backdrop-blur-xs transition-colors cursor-pointer ${
              compared
                ? 'border-[#0062FF] bg-[#EEF4FF]/95 text-[#0062FF]'
                : 'border-zinc-200/90 bg-white/95 text-zinc-500 hover:border-zinc-300 hover:text-[#111827]'
            }`}
          >
            <GitCompareArrows className="h-3.5 w-3.5" />
          </button>
        </div>

        <Link to={`/product/${product.slug}`} className="flex h-full w-full items-center justify-center">
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
      </div>

      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            {displayBrand(product.brand)}
          </span>
          <RatingStars rating={product.ratingAvg} reviewCount={product.reviewCount} />
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="text-sm font-bold text-[#111827] hover:text-[#0062FF] transition-colors line-clamp-2 min-h-[40px] leading-snug"
        >
          {product.name}
        </Link>

        {/* Clean Minimalist Spec Highlights */}
        <ul className="mt-2.5 space-y-1 border-t border-zinc-100 pt-2.5 text-[11px] text-zinc-600 flex-1">
          {product.shortSpecs.slice(0, 3).map((spec, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <span className="mt-1.5 h-1 w-1 rounded-full bg-zinc-400 shrink-0" />
              <span className="line-clamp-1">{spec}</span>
            </li>
          ))}
        </ul>

        <div className="mt-3.5 border-t border-zinc-100 pt-3">
          <PriceDisplay price={product.price} discountPrice={product.discountPrice} size="md" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, 1, true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-[#111827] hover:border-[#0062FF] hover:text-[#0062FF] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Add
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="inline-flex items-center justify-center gap-1 rounded-full bg-[#0062FF] px-3 py-2 text-xs font-semibold text-white hover:bg-[#004ED6] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <span>Buy Now</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
