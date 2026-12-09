import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Heart,
  GitCompareArrows,
  ShoppingCart,
  ArrowUpRight,
  ShieldCheck,
  Truck,
  MapPin,
  CheckCircle2,
  Plus,
  Minus,
  Maximize2,
  X,
  Star,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import type { Product, Review } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { PriceDisplay } from '../components/common/PriceDisplay';
import { RatingStars } from '../components/common/RatingStars';
import { ProductCard } from '../components/common/ProductCard';
import { EmptyState } from '../components/common/EmptyState';
import { availabilityBadgeMeta, brandCopy, displayBrand, formatBDT } from '../utils/format';

interface ProductDetailResponse {
  product: Product;
  reviews: Review[];
  relatedProducts: Product[];
  similarProducts: Product[];
}

export function ProductDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, pushToast } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isCompared, toggleCompare } = useCompare();

  const [detail, setDetail] = useState<ProductDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    setSelectedImageIdx(0);
    setQuantity(1);

    apiRequest<ProductDetailResponse>(`/products/${slug}`)
      .then((res) => setDetail(res))
      .catch((err) => setError(err instanceof Error ? err.message : 'Product not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
          <div className="lg:col-span-6 aspect-square rounded-3xl bg-zinc-200" />
          <div className="lg:col-span-6 space-y-4">
            <div className="h-6 w-32 rounded-full bg-zinc-200" />
            <div className="h-10 w-3/4 rounded-xl bg-zinc-200" />
            <div className="h-28 w-full rounded-2xl bg-zinc-100" />
            <div className="h-14 w-64 rounded-full bg-zinc-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          title="Product Not Found"
          description={error ?? 'This item may have been removed or renamed.'}
          actionLabel="Back to All Products"
          actionTo="/products"
        />
      </div>
    );
  }

  const { product, reviews, relatedProducts, similarProducts } = detail;
  const outOfStock = product.availabilityStatus === 'out_of_stock' || product.stock <= 0;
  const stockBadge = availabilityBadgeMeta(product.availabilityStatus, product.stock);
  const wishlisted = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const activeImage = product.images[selectedImageIdx] ?? product.images[0];

  const handleBuyNow = async () => {
    const ok = await addToCart(product, quantity, false);
    if (ok) navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      pushToast('Please sign in to submit a verified review.', 'info');
      navigate('/login');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await apiRequest<{ review: Review; ratingAvg?: number; reviewCount?: number }>(
        `/products/${product.slug}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify({
            rating: reviewRating,
            title: reviewTitle.trim(),
            comment: reviewComment.trim(),
          }),
        }
      );
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              reviews: [res.review, ...prev.reviews],
              product: {
                ...prev.product,
                ratingAvg: res.ratingAvg ?? prev.product.ratingAvg,
                reviewCount: res.reviewCount ?? prev.product.reviewCount + 1,
              },
            }
          : prev
      );
      setReviewTitle('');
      setReviewComment('');
      pushToast('Thank you! Your review has been published.');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to post review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const specEntries = Object.entries(product.specifications ?? {});

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Breadcrumbs
        items={[
          { label: product.categoryName, to: `/category/${product.categorySlug}` },
          { label: product.name },
        ]}
      />

      {/* Primary Product Presentation */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-8 shadow-2xs">
        {/* Large Gallery Stage */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="relative aspect-square rounded-2xl border border-zinc-100 bg-[#F7F8FA] p-8 flex items-center justify-center overflow-hidden group">
            <img
              src={activeImage}
              alt={product.name}
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 cursor-zoom-in"
              onClick={() => setLightboxOpen(true)}
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Zoom product image"
              className="absolute bottom-4 right-4 rounded-full border border-zinc-200 bg-white/95 p-2.5 text-zinc-600 hover:text-[#0062FF] shadow-xs cursor-pointer"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-square rounded-2xl border p-2.5 bg-[#F7F8FA] transition-all cursor-pointer ${
                    idx === selectedImageIdx
                      ? 'border-[#0062FF] ring-2 ring-[#0062FF]/20'
                      : 'border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Buy Box */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/products?brand=${encodeURIComponent(product.brand)}`}
                className="rounded-full bg-[#EEF4FF] px-3 py-1 text-xs font-bold text-[#0062FF] hover:bg-blue-100"
              >
                {displayBrand(product.brand)}
              </Link>
              <span className="rounded-full bg-[#F7F8FA] border border-zinc-200 px-3 py-1 text-xs font-mono font-medium text-zinc-600">
                SKU: {product.sku}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-bold ${stockBadge.className}`}
              >
                {stockBadge.label}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4">
              <RatingStars rating={product.ratingAvg} reviewCount={product.reviewCount} size="md" />
              <a href="#reviews" className="text-xs font-semibold text-[#0062FF] hover:underline">
                {reviews.length} Verified Reviews
              </a>
            </div>

            {/* Key Specifications Summary */}
            <div className="rounded-2xl border border-zinc-100 bg-[#F7F8FA] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2.5">
                Key Specifications
              </p>
              <ul className="space-y-1.5 text-sm text-zinc-700">
                {product.shortSpecs.map((spec, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#0062FF] shrink-0 mt-0.5" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Pricing & EMI */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <PriceDisplay
                price={product.price}
                discountPrice={product.discountPrice}
                size="lg"
                showCashLabel
              />
              {product.emiMonths > 0 && (
                <div className="rounded-xl bg-[#F7F8FA] border border-zinc-200/80 px-4 py-2.5 text-xs">
                  <p className="font-bold text-[#111827]">0% EMI Available</p>
                  <p className="text-[#0062FF] font-semibold font-mono mt-0.5">
                    From {formatBDT(Math.round(product.effectivePrice / product.emiMonths))}/mo ×{' '}
                    {product.emiMonths} mos
                  </p>
                </div>
              )}
            </div>

            {/* Quantity & Action Pills */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center rounded-full border border-zinc-300 bg-white">
                <button
                  type="button"
                  disabled={quantity <= 1 || outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-3 text-zinc-600 hover:text-[#0062FF] disabled:opacity-30 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-[#111827]">{quantity}</span>
                <button
                  type="button"
                  disabled={quantity >= product.stock || outOfStock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="px-3.5 py-3 text-zinc-600 hover:text-[#0062FF] disabled:opacity-30 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, quantity, true)}
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-5 py-3 text-sm font-bold text-[#111827] hover:border-[#0062FF] hover:text-[#0062FF] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0062FF] px-6 py-3 text-sm font-bold text-white hover:bg-[#004ED6] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <span>Buy Now</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`rounded-full border p-3 transition-colors cursor-pointer ${
                  wishlisted
                    ? 'border-rose-300 bg-rose-50 text-rose-600'
                    : 'border-zinc-300 text-zinc-600 hover:border-zinc-400 hover:text-[#111827]'
                }`}
                title="Add to Wishlist"
              >
                <Heart className={`h-5 w-5 ${wishlisted ? 'fill-rose-500' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => toggleCompare(product)}
                className={`rounded-full border p-3 transition-colors cursor-pointer ${
                  compared
                    ? 'border-[#0062FF] bg-[#EEF4FF] text-[#0062FF]'
                    : 'border-zinc-300 text-zinc-600 hover:border-zinc-400 hover:text-[#111827]'
                }`}
                title="Compare Specs"
              >
                <GitCompareArrows className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Delivery & Warranty Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-zinc-100 pt-5 text-xs">
            <div className="flex items-start gap-2.5 rounded-2xl bg-[#F7F8FA] p-3.5">
              <Truck className="h-4 w-4 text-[#0062FF] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-[#111827]">Dhaka &amp; BD Delivery</p>
                <p className="text-zinc-600 mt-0.5">
                  Dhaka 24–48h (৳60) • BD 2–5d (৳130) • Free ৳50k+
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-2xl bg-[#F7F8FA] p-3.5">
              <MapPin className="h-4 w-4 text-[#0062FF] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-[#111827]">Demo Showroom Locations</p>
                <p className="text-zinc-600 mt-0.5">
                  Dhaka, Chattogram, Sylhet &amp; Rajshahi (Demo)
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-2xl bg-[#F7F8FA] p-3.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-[#111827]">Warranty &amp; COD</p>
                <p className="text-zinc-600 mt-0.5">
                  {brandCopy(product.warranty)} • Cash on Delivery
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Specifications + Description + Reviews */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-7">
            <h2 className="text-xl font-extrabold text-[#111827] mb-5">
              Detailed Specifications
            </h2>
            {specEntries.length === 0 ? (
              <p className="text-sm text-zinc-500">Specifications provided in key highlights above.</p>
            ) : (
              <div className="space-y-5">
                {specEntries.map(([sectionName, fields]) => (
                  <div key={sectionName} className="overflow-hidden rounded-2xl border border-zinc-200">
                    <div className="bg-[#F7F8FA] px-4 py-2.5 border-b border-zinc-200">
                      <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#0062FF]">
                        {sectionName}
                      </h3>
                    </div>
                    <table className="w-full text-sm">
                      <tbody className="divide-y divide-zinc-100">
                        {Object.entries(fields).map(([key, val]) => (
                          <tr key={key} className="hover:bg-[#F7F8FA]/70">
                            <td className="w-1/3 px-4 py-3 font-semibold text-zinc-500 bg-[#F7F8FA]/40">
                              {key}
                            </td>
                            <td className="px-4 py-3 text-[#111827] font-medium">{brandCopy(val)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-7">
            <h2 className="text-xl font-extrabold text-[#111827] mb-3">
              Product Overview
            </h2>
            <p className="text-sm text-zinc-700 leading-relaxed">{brandCopy(product.description ?? '')}</p>
          </section>

          {/* Customer Ratings & Reviews */}
          <section id="reviews" className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-xl font-extrabold text-[#111827]">
                  Customer Ratings &amp; Reviews ({reviews.length})
                </h2>
                <div className="mt-1.5">
                  <RatingStars rating={product.ratingAvg} reviewCount={reviews.length} size="md" />
                </div>
              </div>
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="mb-6 rounded-2xl border border-zinc-200 bg-[#F7F8FA] p-5 space-y-3"
            >
              <p className="text-sm font-bold text-[#111827]">
                Write a Review {user ? `as ${user.name}` : '(Sign in required)'}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-600">Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-0.5 cursor-pointer"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= reviewRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-white text-zinc-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                minLength={3}
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Review headline (e.g. Clean build & crisp display)"
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm focus:border-[#0062FF] focus:outline-none"
              />
              <textarea
                rows={3}
                required
                minLength={8}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience with performance, thermals, or delivery..."
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm focus:border-[#0062FF] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="rounded-full bg-[#111827] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#0062FF] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submittingReview ? 'Submitting...' : user ? 'Submit Review' : 'Sign In to Review'}
              </button>
            </form>

            {reviews.length === 0 ? (
              <p className="text-sm text-zinc-500">No reviews yet. Be the first to review this product.</p>
            ) : (
              <div className="divide-y divide-zinc-100">
                {reviews.map((rev) => (
                  <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <RatingStars rating={rev.rating} />
                        <span className="text-sm font-bold text-[#111827]">{rev.title}</span>
                      </div>
                      <span className="text-xs text-zinc-400">
                        {new Date(rev.createdAt).toLocaleDateString('en-BD')}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-zinc-700 leading-relaxed">{brandCopy(rev.comment)}</p>
                    <p className="mt-2 text-xs text-zinc-500">
                      By <span className="font-semibold text-[#111827]">{brandCopy(rev.authorName)}</span>
                      {rev.verifiedPurchase && (
                        <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> Verified Buyer
                        </span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Related Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-3xl border border-zinc-200/90 bg-white p-6">
            <h2 className="text-base font-extrabold text-[#111827] mb-4">Related Products</h2>
            <div className="space-y-3">
              {relatedProducts.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/product/${rel.slug}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-zinc-100 p-3 hover:border-[#0062FF] hover:bg-[#F7F8FA] transition-colors"
                >
                  <img
                    src={rel.images[0]}
                    alt={rel.name}
                    className="h-16 w-16 rounded-xl bg-[#F7F8FA] object-contain p-1.5 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#111827] line-clamp-2">{rel.name}</p>
                    <p className="mt-1 text-sm font-extrabold text-[#0062FF] font-mono">
                      {formatBDT(rel.effectivePrice)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Similar Product Recommendations */}
      {similarProducts.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-extrabold text-[#111827] mb-5">
            Similar Product Recommendations
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {similarProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-3xl w-full rounded-3xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-4 right-4 rounded-full bg-[#F7F8FA] p-2 text-zinc-600 hover:text-[#111827] cursor-pointer"
              aria-label="Close zoom view"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={activeImage}
              alt={product.name}
              className="max-h-[75vh] w-full object-contain mx-auto"
            />
          </div>
        </div>
      )}
    </div>
  );
}
