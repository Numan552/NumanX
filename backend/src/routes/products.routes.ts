import { Router } from 'express';
import { z } from 'zod';
import { getDb, runInTransaction } from '../db/connection.js';
import { optionalAuth, requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { HttpError } from '../middleware/errorHandler.js';

const router = Router();

export interface ProductJoinedRow {
  id: number;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  category_id: number;
  category_name: string;
  category_slug: string;
  category_parent_slug: string | null;
  price: number;
  discount_price: number | null;
  stock: number;
  availability_status: string;
  rating_avg: number;
  review_count: number;
  sold_count: number;
  short_specs_json: string;
  specifications_json: string;
  description: string;
  images_json: string;
  warranty: string;
  emi_months: number;
  is_featured: number;
  is_latest: number;
  is_bestseller: number;
  is_special_offer: number;
  is_recommended: number;
  created_at: string;
}

export function formatProduct(row: ProductJoinedRow, includeSpecs = false) {
  const effectivePrice = row.discount_price ?? row.price;
  const discountPercent =
    row.discount_price && row.discount_price < row.price
      ? Math.round(((row.price - row.discount_price) / row.price) * 100)
      : 0;

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    brand: row.brand,
    categoryId: row.category_id,
    categoryName: row.category_name,
    categorySlug: row.category_slug,
    price: row.price,
    discountPrice: row.discount_price,
    effectivePrice,
    discountPercent,
    stock: row.stock,
    availabilityStatus: row.availability_status,
    ratingAvg: Number(row.rating_avg.toFixed(1)),
    reviewCount: row.review_count,
    soldCount: row.sold_count,
    shortSpecs: JSON.parse(row.short_specs_json || '[]') as string[],
    ...(includeSpecs
      ? {
          specifications: JSON.parse(row.specifications_json || '{}') as Record<
            string,
            Record<string, string>
          >,
          description: row.description,
        }
      : {}),
    images: JSON.parse(row.images_json || '[]') as string[],
    warranty: row.warranty,
    emiMonths: row.emi_months,
    isFeatured: Boolean(row.is_featured),
    isLatest: Boolean(row.is_latest),
    isBestseller: Boolean(row.is_bestseller),
    isSpecialOffer: Boolean(row.is_special_offer),
    isRecommended: Boolean(row.is_recommended),
    createdAt: row.created_at,
  };
}

const PRODUCT_SELECT = `
  SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.parent_slug AS category_parent_slug
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

router.get('/sections', (_req, res) => {
  const db = getDb();
  const fetchFlag = (column: string, orderBy = 'p.id DESC', limit = 8) => {
    const rows = db
      .prepare(`${PRODUCT_SELECT} WHERE ${column} = 1 ORDER BY ${orderBy} LIMIT ?`)
      .all(limit) as unknown as ProductJoinedRow[];
    return rows.map((r) => formatProduct(r));
  };

  res.json({
    featured: fetchFlag('p.is_featured', 'p.sold_count DESC', 8),
    latest: fetchFlag('p.is_latest', 'p.created_at DESC, p.id DESC', 8),
    bestselling: fetchFlag('p.is_bestseller', 'p.sold_count DESC', 8),
    specialOffers: fetchFlag('p.is_special_offer', '(p.price - COALESCE(p.discount_price, p.price)) DESC', 8),
    recommended: fetchFlag('p.is_recommended', 'p.rating_avg DESC, p.review_count DESC', 8),
  });
});

router.get('/brands', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT brand, COUNT(*) AS product_count
       FROM products
       GROUP BY brand
       ORDER BY product_count DESC, brand ASC`
    )
    .all() as unknown as Array<{ brand: string; product_count: number }>;

  res.json({
    brands: rows.map((r) => ({ name: r.brand, productCount: r.product_count })),
  });
});

router.get('/compare', (req, res, next) => {
  try {
    const rawIds = String(req.query.ids ?? '').trim();
    const rawSlugs = String(req.query.slugs ?? '').trim();

    const db = getDb();
    let rows: ProductJoinedRow[] = [];

    if (rawIds) {
      const ids = rawIds
        .split(',')
        .map((n) => Number(n.trim()))
        .filter((n) => Number.isInteger(n) && n > 0)
        .slice(0, 4);
      if (ids.length > 0) {
        const placeholders = ids.map(() => '?').join(',');
        rows = db
          .prepare(`${PRODUCT_SELECT} WHERE p.id IN (${placeholders})`)
          .all(...ids) as unknown as ProductJoinedRow[];
      }
    } else if (rawSlugs) {
      const slugs = rawSlugs
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4);
      if (slugs.length > 0) {
        const placeholders = slugs.map(() => '?').join(',');
        rows = db
          .prepare(`${PRODUCT_SELECT} WHERE p.slug IN (${placeholders})`)
          .all(...slugs) as unknown as ProductJoinedRow[];
      }
    }

    res.json({ products: rows.map((r) => formatProduct(r, true)) });
  } catch (err) {
    next(err);
  }
});

router.get('/', (req, res) => {
  const db = getDb();
  const q = String(req.query.q ?? '').trim();
  const category = String(req.query.category ?? '').trim();
  const brandsParam = String(req.query.brand ?? '').trim();
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;
  const availabilityParam = String(req.query.availability ?? '').trim();
  const minRating = req.query.minRating ? Number(req.query.minRating) : null;
  const section = String(req.query.section ?? '').trim();
  const sort = String(req.query.sort ?? 'popular').trim();
  const page = Math.max(1, Number(req.query.page ?? 1) || 1);
  const limit = Math.min(48, Math.max(1, Number(req.query.limit ?? 12) || 12));

  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (q) {
    conditions.push(
      '(p.name LIKE ? OR p.brand LIKE ? OR p.sku LIKE ? OR p.short_specs_json LIKE ? OR p.description LIKE ? OR p.specifications_json LIKE ? OR c.name LIKE ?)'
    );
    const like = `%${q}%`;
    params.push(like, like, like, like, like, like, like);
  }

  if (category) {
    conditions.push('(c.slug = ? OR c.parent_slug = ?)');
    params.push(category, category);
  }

  if (brandsParam) {
    const brands = brandsParam
      .split(',')
      .map((b) => b.trim())
      .filter(Boolean);
    if (brands.length > 0) {
      conditions.push(`LOWER(p.brand) IN (${brands.map(() => 'LOWER(?)').join(',')})`);
      params.push(...brands);
    }
  }

  if (minPrice !== null && !Number.isNaN(minPrice)) {
    conditions.push('COALESCE(p.discount_price, p.price) >= ?');
    params.push(minPrice);
  }

  if (maxPrice !== null && !Number.isNaN(maxPrice)) {
    conditions.push('COALESCE(p.discount_price, p.price) <= ?');
    params.push(maxPrice);
  }

  if (availabilityParam) {
    const statuses = availabilityParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (statuses.length > 0) {
      conditions.push(`p.availability_status IN (${statuses.map(() => '?').join(',')})`);
      params.push(...statuses);
    }
  }

  if (minRating !== null && !Number.isNaN(minRating)) {
    conditions.push('p.rating_avg >= ?');
    params.push(minRating);
  }

  if (section === 'featured') conditions.push('p.is_featured = 1');
  if (section === 'latest') conditions.push('p.is_latest = 1');
  if (section === 'bestselling') conditions.push('p.is_bestseller = 1');
  if (section === 'offers') conditions.push('p.is_special_offer = 1');
  if (section === 'recommended') conditions.push('p.is_recommended = 1');

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  let orderBy = 'p.sold_count DESC, p.id DESC';
  switch (sort) {
    case 'price_asc':
      orderBy = 'COALESCE(p.discount_price, p.price) ASC, p.id DESC';
      break;
    case 'price_desc':
      orderBy = 'COALESCE(p.discount_price, p.price) DESC, p.id DESC';
      break;
    case 'newest':
      orderBy = 'p.created_at DESC, p.id DESC';
      break;
    case 'rating':
      orderBy = 'p.rating_avg DESC, p.review_count DESC';
      break;
    case 'popular':
    default:
      orderBy = 'p.sold_count DESC, p.is_featured DESC, p.id DESC';
      break;
  }

  const totalRow = db
    .prepare(
      `SELECT COUNT(*) AS total FROM products p JOIN categories c ON c.id = p.category_id ${whereClause}`
    )
    .get(...params) as { total: number };

  const total = totalRow.total;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * limit;

  const rows = db
    .prepare(`${PRODUCT_SELECT} ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(...params, limit, offset) as unknown as ProductJoinedRow[];

  // Available facets within current category/search scope (excluding brand filter for multi-select ergonomics)
  const facetConditions: string[] = [];
  const facetParams: Array<string | number> = [];
  if (q) {
    facetConditions.push(
      '(p.name LIKE ? OR p.brand LIKE ? OR p.sku LIKE ? OR p.short_specs_json LIKE ? OR p.description LIKE ? OR p.specifications_json LIKE ? OR c.name LIKE ?)'
    );
    const like = `%${q}%`;
    facetParams.push(like, like, like, like, like, like, like);
  }
  if (category) {
    facetConditions.push('(c.slug = ? OR c.parent_slug = ?)');
    facetParams.push(category, category);
  }
  const facetWhere = facetConditions.length > 0 ? `WHERE ${facetConditions.join(' AND ')}` : '';

  const availableBrands = db
    .prepare(
      `SELECT p.brand AS name, COUNT(*) AS count
       FROM products p JOIN categories c ON c.id = p.category_id
       ${facetWhere}
       GROUP BY p.brand
       ORDER BY count DESC, p.brand ASC`
    )
    .all(...facetParams) as Array<{ name: string; count: number }>;

  const priceStats = db
    .prepare(
      `SELECT MIN(COALESCE(p.discount_price, p.price)) AS min_price,
              MAX(COALESCE(p.discount_price, p.price)) AS max_price
       FROM products p JOIN categories c ON c.id = p.category_id
       ${facetWhere}`
    )
    .get(...facetParams) as { min_price: number | null; max_price: number | null };

  res.json({
    products: rows.map((r) => formatProduct(r)),
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
    },
    facets: {
      brands: availableBrands,
      minPrice: priceStats.min_price ?? 0,
      maxPrice: priceStats.max_price ?? 300000,
    },
  });
});

router.get('/:slug', (req, res, next) => {
  try {
    const db = getDb();
    const row = db
      .prepare(`${PRODUCT_SELECT} WHERE p.slug = ?`)
      .get(String(req.params.slug)) as unknown as ProductJoinedRow | undefined;

    if (!row) {
      throw new HttpError(404, 'Product not found.');
    }

    const reviews = db
      .prepare(
        `SELECT id, author_name, rating, title, comment, verified_purchase, created_at
         FROM reviews
         WHERE product_id = ?
         ORDER BY created_at DESC, id DESC`
      )
      .all(row.id) as Array<{
      id: number;
      author_name: string;
      rating: number;
      title: string;
      comment: string;
      verified_purchase: number;
      created_at: string;
    }>;

    // Related products: same category
    const relatedRows = db
      .prepare(
        `${PRODUCT_SELECT}
         WHERE p.category_id = ? AND p.id != ?
         ORDER BY p.sold_count DESC
         LIMIT 4`
      )
      .all(row.category_id, row.id) as unknown as ProductJoinedRow[];

    // Similar products: similar price tier or shared brand/parent category
    const effectivePrice = row.discount_price ?? row.price;
    const minSimilar = Math.round(effectivePrice * 0.55);
    const maxSimilar = Math.round(effectivePrice * 1.65);

    const similarRows = db
      .prepare(
        `${PRODUCT_SELECT}
         WHERE p.id != ?
           AND (p.brand = ? OR c.parent_slug = ? OR COALESCE(p.discount_price, p.price) BETWEEN ? AND ?)
         ORDER BY CASE WHEN p.category_id = ? THEN 1 ELSE 0 END ASC,
                  ABS(COALESCE(p.discount_price, p.price) - ?) ASC
         LIMIT 4`
      )
      .all(
        row.id,
        row.brand,
        row.category_parent_slug ?? row.category_slug,
        minSimilar,
        maxSimilar,
        row.category_id,
        effectivePrice
      ) as unknown as ProductJoinedRow[];

    res.json({
      product: formatProduct(row, true),
      reviews: reviews.map((rev) => ({
        id: rev.id,
        authorName: rev.author_name,
        rating: rev.rating,
        title: rev.title,
        comment: rev.comment,
        verifiedPurchase: Boolean(rev.verified_purchase),
        createdAt: rev.created_at,
      })),
      relatedProducts: relatedRows.map((r) => formatProduct(r)),
      similarProducts: similarRows.map((r) => formatProduct(r)),
    });
  } catch (err) {
    next(err);
  }
});

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3, 'Review title is required').max(120),
  comment: z.string().trim().min(8, 'Review comment must be at least 8 characters').max(1000),
});

router.post(
  '/:slug/reviews',
  requireAuth,
  validateBody(reviewSchema),
  (req: AuthenticatedRequest, res, next) => {
    try {
      const db = getDb();
      const product = db
        .prepare('SELECT id FROM products WHERE slug = ?')
        .get(String(req.params.slug)) as { id: number } | undefined;

      if (!product) {
        throw new HttpError(404, 'Product not found.');
      }

      const { rating, title, comment } = req.body;
      const purchased = db
        .prepare(
          `SELECT o.id FROM orders o
           JOIN order_items oi ON oi.order_id = o.id
           WHERE o.user_id = ? AND oi.product_id = ? AND o.order_status != 'cancelled'
           LIMIT 1`
        )
        .get(req.user!.userId, product.id);

      const result = runInTransaction((tx) => {
        const insertRes = tx
          .prepare(
            `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified_purchase)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
          .run(
            product.id,
            req.user!.userId,
            req.user!.name,
            rating,
            title,
            comment,
            purchased ? 1 : 0
          );

        const stats = tx
          .prepare(
            'SELECT AVG(rating) AS avg_rating, COUNT(*) AS cnt FROM reviews WHERE product_id = ?'
          )
          .get(product.id) as { avg_rating: number; cnt: number };

        const ratingAvg = Number((stats.avg_rating ?? 0).toFixed(2));
        tx.prepare('UPDATE products SET rating_avg = ?, review_count = ? WHERE id = ?').run(
          ratingAvg,
          stats.cnt,
          product.id
        );

        const newReview = tx
          .prepare('SELECT * FROM reviews WHERE id = ?')
          .get(Number(insertRes.lastInsertRowid)) as {
          id: number;
          author_name: string;
          rating: number;
          title: string;
          comment: string;
          verified_purchase: number;
          created_at: string;
        };

        return { newReview, ratingAvg, reviewCount: stats.cnt };
      });

      res.status(201).json({
        ratingAvg: Number(result.ratingAvg.toFixed(1)),
        reviewCount: result.reviewCount,
        review: {
          id: result.newReview.id,
          authorName: result.newReview.author_name,
          rating: result.newReview.rating,
          title: result.newReview.title,
          comment: result.newReview.comment,
          verifiedPurchase: Boolean(result.newReview.verified_purchase),
          createdAt: result.newReview.created_at,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/validate-coupon', optionalAuth, (req, res, next) => {
  try {
    const code = String(req.body?.code ?? '').trim().toUpperCase();
    const subtotal = Number(req.body?.subtotal ?? 0);
    if (!code) {
      throw new HttpError(400, 'Please enter a coupon code.');
    }

    const db = getDb();
    const coupon = db
      .prepare('SELECT * FROM coupons WHERE UPPER(code) = ? AND active = 1')
      .get(code) as
      | {
          code: string;
          discount_type: 'percent' | 'fixed';
          discount_value: number;
          min_order: number;
          max_discount: number | null;
        }
      | undefined;

    if (!coupon) {
      throw new HttpError(404, 'Invalid or expired coupon code.');
    }

    if (subtotal < coupon.min_order) {
      throw new HttpError(
        400,
        `Minimum order of ৳${coupon.min_order.toLocaleString('en-US')} required for coupon ${coupon.code}.`
      );
    }

    let discountAmount =
      coupon.discount_type === 'percent'
        ? Math.round((subtotal * coupon.discount_value) / 100)
        : coupon.discount_value;

    if (coupon.max_discount !== null) {
      discountAmount = Math.min(discountAmount, coupon.max_discount);
    }
    discountAmount = Math.min(discountAmount, subtotal);

    res.json({
      valid: true,
      code: coupon.code,
      discountAmount,
      description:
        coupon.discount_type === 'percent'
          ? `${coupon.discount_value}% off (up to ৳${(coupon.max_discount ?? discountAmount).toLocaleString('en-US')})`
          : `৳${coupon.discount_value.toLocaleString('en-US')} flat discount`,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
