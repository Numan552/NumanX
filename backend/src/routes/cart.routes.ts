import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/connection.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { HttpError } from '../middleware/errorHandler.js';

const router = Router();

const addCartSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(20).default(1),
});

const updateCartSchema = z.object({
  quantity: z.number().int().min(1).max(20),
});

const mergeCartSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .max(50),
});

interface CartJoinedRow {
  id: number;
  product_id: number;
  quantity: number;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  price: number;
  discount_price: number | null;
  stock: number;
  availability_status: string;
  images_json: string;
  category_name: string;
  category_slug: string;
}

function getCartForUser(userId: number) {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ci.id, ci.product_id, ci.quantity,
              p.name, p.slug, p.sku, p.brand, p.price, p.discount_price,
              p.stock, p.availability_status, p.images_json,
              c.name AS category_name, c.slug AS category_slug
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN categories c ON c.id = p.category_id
       WHERE ci.user_id = ?
       ORDER BY ci.updated_at DESC`
    )
    .all(userId) as unknown as CartJoinedRow[];

  return rows.map((row) => {
    const unitPrice = row.discount_price ?? row.price;
    const images = JSON.parse(row.images_json || '[]') as string[];
    return {
      id: row.id,
      productId: row.product_id,
      quantity: row.quantity,
      name: row.name,
      slug: row.slug,
      sku: row.sku,
      brand: row.brand,
      price: row.price,
      discountPrice: row.discount_price,
      unitPrice,
      lineTotal: unitPrice * row.quantity,
      stock: row.stock,
      availabilityStatus: row.availability_status,
      image: images[0] ?? '/images/prod-ultrabook.jpg',
      categoryName: row.category_name,
      categorySlug: row.category_slug,
    };
  });
}

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ items: getCartForUser(req.user!.userId) });
});

router.post('/items', requireAuth, validateBody(addCartSchema), (req: AuthenticatedRequest, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const db = getDb();
    const product = db
      .prepare('SELECT id, stock, availability_status FROM products WHERE id = ?')
      .get(productId) as { id: number; stock: number; availability_status: string } | undefined;

    if (!product) {
      throw new HttpError(404, 'Product not found.');
    }
    if (product.availability_status === 'out_of_stock' || product.stock <= 0) {
      throw new HttpError(400, 'This product is currently out of stock.');
    }

    const existing = db
      .prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?')
      .get(req.user!.userId, productId) as { id: number; quantity: number } | undefined;

    const desiredQty = Math.min(product.stock, (existing?.quantity ?? 0) + quantity);

    if (existing) {
      db.prepare(
        "UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ?"
      ).run(desiredQty, existing.id);
    } else {
      db.prepare(
        'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)'
      ).run(req.user!.userId, productId, desiredQty);
    }

    res.status(201).json({ items: getCartForUser(req.user!.userId) });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/items/:productId',
  requireAuth,
  validateBody(updateCartSchema),
  (req: AuthenticatedRequest, res, next) => {
    try {
      const productId = Number(req.params.productId);
      const { quantity } = req.body;
      const db = getDb();

      const product = db
        .prepare('SELECT stock, availability_status FROM products WHERE id = ?')
        .get(productId) as { stock: number; availability_status: string } | undefined;

      if (!product) {
        throw new HttpError(404, 'Product not found.');
      }
      if (quantity > product.stock) {
        throw new HttpError(400, `Only ${product.stock} unit(s) available in stock.`);
      }

      db.prepare(
        "UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE user_id = ? AND product_id = ?"
      ).run(quantity, req.user!.userId, productId);

      res.json({ items: getCartForUser(req.user!.userId) });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/items/:productId', requireAuth, (req: AuthenticatedRequest, res) => {
  const productId = Number(req.params.productId);
  const db = getDb();
  db.prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?').run(
    req.user!.userId,
    productId
  );
  res.json({ items: getCartForUser(req.user!.userId) });
});

router.delete('/', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user!.userId);
  res.json({ items: [] });
});

router.post('/merge', requireAuth, validateBody(mergeCartSchema), (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const { items } = req.body as { items: Array<{ productId: number; quantity: number }> };

  for (const item of items) {
    const product = db
      .prepare('SELECT id, stock, availability_status FROM products WHERE id = ?')
      .get(item.productId) as { id: number; stock: number; availability_status: string } | undefined;

    if (!product || product.stock <= 0 || product.availability_status === 'out_of_stock') {
      continue;
    }

    const existing = db
      .prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?')
      .get(req.user!.userId, item.productId) as { id: number; quantity: number } | undefined;

    const mergedQty = Math.min(product.stock, (existing?.quantity ?? 0) + item.quantity);
    if (existing) {
      db.prepare(
        "UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ?"
      ).run(mergedQty, existing.id);
    } else {
      db.prepare(
        'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)'
      ).run(req.user!.userId, item.productId, mergedQty);
    }
  }

  res.json({ items: getCartForUser(req.user!.userId) });
});

export default router;
