import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/EmptyState';
import { PriceDisplay } from '../components/common/PriceDisplay';
import { RatingStars } from '../components/common/RatingStars';
import { displayBrand } from '../utils/format';
import type { Product } from '../types';

export function WishlistPage() {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = async (item: (typeof items)[number]) => {
    const productStub: Product = {
      id: item.productId,
      name: item.name,
      slug: item.slug,
      sku: item.sku,
      brand: item.brand,
      categoryId: 0,
      categoryName: item.categoryName,
      categorySlug: item.categorySlug,
      price: item.price,
      discountPrice: item.discountPrice,
      effectivePrice: item.discountPrice ?? item.price,
      discountPercent: 0,
      stock: item.stock,
      availabilityStatus: item.availabilityStatus,
      ratingAvg: item.ratingAvg,
      reviewCount: item.reviewCount,
      soldCount: 0,
      shortSpecs: item.shortSpecs,
      images: item.images,
      warranty: '',
      emiMonths: 0,
      isFeatured: false,
      isLatest: false,
      isBestseller: false,
      isSpecialOffer: false,
      isRecommended: false,
      createdAt: '',
    };
    const ok = await addToCart(productStub, 1, true);
    if (ok) {
      await removeFromWishlist(item.productId);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Breadcrumbs items={[{ label: 'Wishlist' }]} />

      <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#111827]">
        Saved Wishlist ({items.length})
      </h1>

      <div className="mt-6">
        {items.length === 0 ? (
          <EmptyState
            title="Your Wishlist is Empty"
            description="Save your favorite laptops, GPUs, monitors, and accessories to compare or buy later."
            actionLabel="Explore Catalog"
            actionTo="/products"
            icon={<Heart className="h-7 w-7" />}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex flex-col rounded-2xl border border-zinc-200/90 bg-white p-4"
              >
                <div className="relative aspect-square rounded-xl bg-[#F7F8FA] p-4 mb-3">
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(item.productId)}
                    aria-label="Remove from wishlist"
                    className="absolute top-2.5 right-2.5 rounded-full bg-white p-1.5 text-zinc-400 hover:text-rose-600 border border-zinc-200 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <Link to={`/product/${item.slug}`} className="flex h-full w-full items-center justify-center">
                    <img
                      src={item.images[0] ?? '/images/prod-ultrabook.jpg'}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  </Link>
                </div>

                <span className="text-[11px] font-bold uppercase text-zinc-500">{displayBrand(item.brand)}</span>
                <Link
                  to={`/product/${item.slug}`}
                  className="text-sm font-bold text-[#111827] hover:text-[#0062FF] line-clamp-2 min-h-[40px] mt-0.5"
                >
                  {item.name}
                </Link>
                <div className="my-2">
                  <RatingStars rating={item.ratingAvg} reviewCount={item.reviewCount} />
                </div>
                <div className="mt-auto space-y-3 pt-3 border-t border-zinc-100">
                  <PriceDisplay price={item.price} discountPrice={item.discountPrice} />
                  <button
                    type="button"
                    disabled={item.stock <= 0}
                    onClick={() => handleMoveToCart(item)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0062FF] py-2.5 text-xs font-bold text-white hover:bg-[#004ED6] disabled:opacity-40 cursor-pointer"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    {item.stock > 0 ? 'Move to Cart' : 'Out of Stock'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
