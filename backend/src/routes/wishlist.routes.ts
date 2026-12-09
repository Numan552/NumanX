import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/connection.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { HttpError } from '../middleware/errorHandler.js';

const router = Router();

const toggleWishlistSchema = z.object({
  productId: z.number().int().positive(),
});

const mergeWishlistSchema = z.object({
  productIds: z.array(z.number().int().positive()).max(100),
});

interface WishlistRow {
  id: number;
  product_id: number;
  created_at: string;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  price: number;
  discount_price: number | null;
  stock: number;
  availability_status: string;
  rating_avg: number;
  review_count: number;
  images_json: string;
  short_specs_json: string;
  category_name: string;
  category_slug: string;
}

function getWishlistForUser(userId: number) {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT wi.id, wi.product_id, wi.created_at,
              p.name, p.slug, p.sku, p.brand, p.price, p.discount_price,
              p.stock, p.availability_status, p.rating_avg, p.review_count,
              p.images_json, p.short_specs_json,
              c.name AS category_name, c.slug AS category_slug
       FROM wishlist_items wi
       JOIN products p ON p.id = wi.product_id
       JOIN categories c ON c.id = p.category_id
       WHERE wi.user_id = ?
       ORDER BY wi.created_at DESC`
    )
    .all(userId) as unknown as WishlistRow[];

  return rows.map((row) => ({
    id: row.id,
    productId: row.product_id,
    createdAt: row.created_at,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    brand: row.brand,
    price: row.price,
    discountPrice: row.discount_price,
    stock: row.stock,
    availabilityStatus: row.availability_status,
    ratingAvg: row.rating_avg,
    reviewCount: row.review_count,
    images: JSON.parse(row.images_json || '[]') as string[],
    shortSpecs: JSON.parse(row.short_specs_json || '[]') as string[],
    categoryName: row.category_name,
    categorySlug: row.category_slug,
  }));
}

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ items: getWishlistForUser(req.user!.userId) });
});

router.post(
  '/toggle',
  requireAuth,
  validateBody(toggleWishlistSchema),
  (req: AuthenticatedRequest, res, next) => {
    try {
      const { productId } = req.body;
      const db = getDb();
      const product = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
      if (!product) {
        throw new HttpError(404, 'Product not found.');
      }

      const existing = db
        .prepare('SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ?')
        .get(req.user!.userId, productId) as { id: number } | undefined;

      let added = false;
      if (existing) {
        db.prepare('DELETE FROM wishlist_items WHERE id = ?').run(existing.id);
      } else {
        db.prepare('INSERT INTO wishlist_items (user_id, product_id) VALUES (?, ?)').run(
          req.user!.userId,
          productId
        );
        added = true;
      }

      res.json({
        added,
        items: getWishlistForUser(req.user!.userId),
      });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/:productId', requireAuth, (req: AuthenticatedRequest, res) => {
  const productId = Number(req.params.productId);
  const db = getDb();
  db.prepare('DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?').run(
    req.user!.userId,
    productId
  );
  res.json({ items: getWishlistForUser(req.user!.userId) });
});

router.post('/merge', requireAuth, validateBody(mergeWishlistSchema), (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const { productIds } = req.body as { productIds: number[] };

  const insert = db.prepare(
    'INSERT OR IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)'
  );
  for (const productId of productIds) {
    const exists = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
    if (exists) {
      insert.run(req.user!.userId, productId);
    }
  }

  res.json({ items: getWishlistForUser(req.user!.userId) });
});

export default router;
