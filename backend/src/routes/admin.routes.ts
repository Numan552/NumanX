import { Router } from 'express';
import { z } from 'zod';
import { getDb, runInTransaction } from '../db/connection.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { HttpError } from '../middleware/errorHandler.js';
import { formatProduct, type ProductJoinedRow } from './products.routes.js';
import { formatCategory } from './categories.routes.js';
import { slugify } from '../utils/slug.js';

const router = Router();
router.use(requireAdmin);

router.get('/dashboard', (_req, res) => {
  const db = getDb();

  const kpis = db
    .prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN order_status != 'cancelled' THEN total ELSE 0 END), 0) AS total_revenue,
        COUNT(*) AS total_orders,
        SUM(CASE WHEN order_status = 'pending' THEN 1 ELSE 0 END) AS pending_orders,
        SUM(CASE WHEN order_status = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders
       FROM orders`
    )
    .get() as {
    total_revenue: number;
    total_orders: number;
    pending_orders: number;
    delivered_orders: number;
  };

  const customerCount = (
    db.prepare("SELECT COUNT(*) AS cnt FROM users WHERE role = 'customer'").get() as { cnt: number }
  ).cnt;

  const productStats = db
    .prepare(
      `SELECT COUNT(*) AS total_products,
              SUM(CASE WHEN stock <= 5 THEN 1 ELSE 0 END) AS low_stock_count,
              SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) AS out_of_stock_count
       FROM products`
    )
    .get() as { total_products: number; low_stock_count: number; out_of_stock_count: number };

  // Daily/Monthly revenue chart data (last 10 distinct order dates)
  const revenueTrend = db
    .prepare(
      `SELECT substr(created_at, 1, 10) AS date,
              COALESCE(SUM(CASE WHEN order_status != 'cancelled' THEN total ELSE 0 END), 0) AS revenue,
              COUNT(*) AS orders
       FROM orders
       GROUP BY substr(created_at, 1, 10)
       ORDER BY date ASC
       LIMIT 14`
    )
    .all() as Array<{ date: string; revenue: number; orders: number }>;

  // Revenue by Category
  const categoryBreakdown = db
    .prepare(
      `SELECT c.name AS category,
              COALESCE(SUM(oi.line_total), 0) AS revenue,
              COALESCE(SUM(oi.quantity), 0) AS units
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       LEFT JOIN order_items oi ON oi.product_id = p.id
       LEFT JOIN orders o ON o.id = oi.order_id AND o.order_status != 'cancelled'
       GROUP BY c.id
       HAVING units > 0 OR c.slug != 'desktop-laptop'
       ORDER BY revenue DESC
       LIMIT 8`
    )
    .all() as Array<{ category: string; revenue: number; units: number }>;

  // Payment method distribution
  const paymentMix = db
    .prepare(
      `SELECT payment_method AS method,
              COUNT(*) AS count,
              COALESCE(SUM(total), 0) AS amount
       FROM orders
       GROUP BY payment_method`
    )
    .all() as Array<{ method: string; count: number; amount: number }>;

  const topProducts = db
    .prepare(
      `SELECT id, name, slug, sku, brand, price, discount_price, stock, sold_count
       FROM products
       ORDER BY sold_count DESC
       LIMIT 5`
    )
    .all();

  const recentOrders = db
    .prepare(
      `SELECT id, order_number, customer_name, customer_phone, district, total,
              payment_method, payment_status, order_status, created_at
       FROM orders
       ORDER BY created_at DESC, id DESC
       LIMIT 8`
    )
    .all();

  res.json({
    kpis: {
      totalRevenue: kpis.total_revenue,
      totalOrders: kpis.total_orders,
      pendingOrders: kpis.pending_orders,
      deliveredOrders: kpis.delivered_orders,
      totalCustomers: customerCount,
      totalProducts: productStats.total_products,
      lowStockCount: productStats.low_stock_count,
      outOfStockCount: productStats.out_of_stock_count,
    },
    charts: {
      revenueTrend,
      categoryBreakdown,
      paymentMix,
    },
    topProducts,
    recentOrders,
  });
});

// Product CRUD
const productPayloadSchema = z.object({
  name: z.string().trim().min(3).max(160),
  slug: z.string().trim().optional(),
  sku: z.string().trim().min(2).max(60),
  brand: z.string().trim().min(2).max(60),
  categoryId: z.number().int().positive(),
  price: z.number().int().min(0),
  discountPrice: z.number().int().min(0).nullable().optional(),
  stock: z.number().int().min(0),
  availabilityStatus: z
    .enum(['in_stock', 'low_stock', 'out_of_stock', 'pre_order'])
    .optional(),
  shortSpecs: z.array(z.string().trim()).default([]),
  specifications: z.record(z.record(z.string())).default({}),
  description: z.string().trim().default(''),
  images: z.array(z.string().trim()).min(1).default(['/images/prod-ultrabook.jpg']),
  warranty: z.string().trim().default('2 Years Official Warranty'),
  emiMonths: z.number().int().min(0).max(36).default(12),
  isFeatured: z.boolean().default(false),
  isLatest: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  isSpecialOffer: z.boolean().default(false),
  isRecommended: z.boolean().default(false),
}).refine((d) => d.discountPrice === null || d.discountPrice === undefined || d.discountPrice <= d.price, {
  message: 'Discount price cannot exceed regular price.',
  path: ['discountPrice'],
});

router.get('/products', (req, res) => {
  const db = getDb();
  const q = String(req.query.q ?? '').trim();
  const where = q ? 'WHERE p.name LIKE ? OR p.sku LIKE ? OR p.brand LIKE ?' : '';
  const params = q ? [`%${q}%`, `%${q}%`, `%${q}%`] : [];
  const rows = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.parent_slug AS category_parent_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${where}
       ORDER BY p.id DESC`
    )
    .all(...params) as unknown as ProductJoinedRow[];

  res.json({ products: rows.map((r) => formatProduct(r, true)) });
});

router.post('/products', validateBody(productPayloadSchema), (req, res, next) => {
  try {
    const data = req.body;
    const db = getDb();
    const baseSlug = slugify(data.slug || data.name);
    const existingSlug = db.prepare('SELECT id FROM products WHERE slug = ?').get(baseSlug);
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const availability =
      data.availabilityStatus ??
      (data.stock === 0 ? 'out_of_stock' : data.stock <= 5 ? 'low_stock' : 'in_stock');

    const result = db
      .prepare(
        `INSERT INTO products (
          name, slug, sku, brand, category_id, price, discount_price, stock,
          availability_status, short_specs_json, specifications_json, description,
          images_json, warranty, emi_months,
          is_featured, is_latest, is_bestseller, is_special_offer, is_recommended
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.name,
        finalSlug,
        data.sku,
        data.brand,
        data.categoryId,
        data.price,
        data.discountPrice ?? null,
        data.stock,
        availability,
        JSON.stringify(data.shortSpecs),
        JSON.stringify(data.specifications),
        data.description,
        JSON.stringify(data.images),
        data.warranty,
        data.emiMonths,
        data.isFeatured ? 1 : 0,
        data.isLatest ? 1 : 0,
        data.isBestseller ? 1 : 0,
        data.isSpecialOffer ? 1 : 0,
        data.isRecommended ? 1 : 0
      );

    const row = db
      .prepare(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.parent_slug AS category_parent_slug
         FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
      )
      .get(Number(result.lastInsertRowid)) as unknown as ProductJoinedRow;

    res.status(201).json({ product: formatProduct(row, true) });
  } catch (err) {
    next(err);
  }
});

router.put('/products/:id', validateBody(productPayloadSchema), (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = req.body;
    const db = getDb();
    const existing = db.prepare('SELECT id, slug FROM products WHERE id = ?').get(id) as
      | { id: number; slug: string }
      | undefined;
    if (!existing) {
      throw new HttpError(404, 'Product not found.');
    }

    const availability =
      data.availabilityStatus ??
      (data.stock === 0 ? 'out_of_stock' : data.stock <= 5 ? 'low_stock' : 'in_stock');

    db.prepare(
      `UPDATE products SET
        name = ?, sku = ?, brand = ?, category_id = ?, price = ?, discount_price = ?,
        stock = ?, availability_status = ?, short_specs_json = ?, specifications_json = ?,
        description = ?, images_json = ?, warranty = ?, emi_months = ?,
        is_featured = ?, is_latest = ?, is_bestseller = ?, is_special_offer = ?, is_recommended = ?
       WHERE id = ?`
    ).run(
      data.name,
      data.sku,
      data.brand,
      data.categoryId,
      data.price,
      data.discountPrice ?? null,
      data.stock,
      availability,
      JSON.stringify(data.shortSpecs),
      JSON.stringify(data.specifications),
      data.description,
      JSON.stringify(data.images),
      data.warranty,
      data.emiMonths,
      data.isFeatured ? 1 : 0,
      data.isLatest ? 1 : 0,
      data.isBestseller ? 1 : 0,
      data.isSpecialOffer ? 1 : 0,
      data.isRecommended ? 1 : 0,
      id
    );

    const row = db
      .prepare(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.parent_slug AS category_parent_slug
         FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
      )
      .get(id) as unknown as ProductJoinedRow;

    res.json({ product: formatProduct(row, true) });
  } catch (err) {
    next(err);
  }
});

router.patch('/products/:id/stock', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const stock = Number(req.body?.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      throw new HttpError(400, 'Stock must be a non-negative integer.');
    }

    const db = getDb();
    const availability =
      req.body?.availabilityStatus ??
      (stock === 0 ? 'out_of_stock' : stock <= 5 ? 'low_stock' : 'in_stock');

    const info = db
      .prepare('UPDATE products SET stock = ?, availability_status = ? WHERE id = ?')
      .run(stock, availability, id);

    if (info.changes === 0) {
      throw new HttpError(404, 'Product not found.');
    }

    res.json({ id, stock, availabilityStatus: availability });
  } catch (err) {
    next(err);
  }
});

router.delete('/products/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
    if (info.changes === 0) {
      throw new HttpError(404, 'Product not found.');
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// Category CRUD
const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().optional(),
  parentSlug: z.string().trim().nullable().optional(),
  description: z.string().trim().default(''),
  imageUrl: z.string().trim().default('/images/prod-ultrabook.jpg'),
  iconName: z.string().trim().default('Cpu'),
  displayOrder: z.number().int().default(0),
  subcategories: z.array(z.string().trim()).default([]),
});

router.get('/categories', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count
       FROM categories c ORDER BY c.display_order ASC, c.id ASC`
    )
    .all() as any[];

  res.json({ categories: rows.map(formatCategory) });
});

router.post('/categories', validateBody(categorySchema), (req, res, next) => {
  try {
    const data = req.body;
    const db = getDb();
    const slug = slugify(data.slug || data.name);
    const result = db
      .prepare(
        `INSERT INTO categories (name, slug, parent_slug, description, image_url, icon_name, display_order, subcategories_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.name,
        slug,
        data.parentSlug ?? null,
        data.description,
        data.imageUrl,
        data.iconName,
        data.displayOrder,
        JSON.stringify(data.subcategories)
      );

    const row = db
      .prepare('SELECT *, 0 AS product_count FROM categories WHERE id = ?')
      .get(Number(result.lastInsertRowid)) as any;

    res.status(201).json({ category: formatCategory(row) });
  } catch (err) {
    next(err);
  }
});

router.put('/categories/:id', validateBody(categorySchema), (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = req.body;
    const db = getDb();
    const info = db
      .prepare(
        `UPDATE categories
         SET name = ?, parent_slug = ?, description = ?, image_url = ?,
             icon_name = ?, display_order = ?, subcategories_json = ?
         WHERE id = ?`
      )
      .run(
        data.name,
        data.parentSlug ?? null,
        data.description,
        data.imageUrl,
        data.iconName,
        data.displayOrder,
        JSON.stringify(data.subcategories),
        id
      );

    if (info.changes === 0) {
      throw new HttpError(404, 'Category not found.');
    }

    const row = db
      .prepare(
        'SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count FROM categories c WHERE c.id = ?'
      )
      .get(id) as any;

    res.json({ category: formatCategory(row) });
  } catch (err) {
    next(err);
  }
});

router.delete('/categories/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const count = (
      db.prepare('SELECT COUNT(*) AS cnt FROM products WHERE category_id = ?').get(id) as {
        cnt: number;
      }
    ).cnt;
    if (count > 0) {
      throw new HttpError(
        400,
        `Cannot delete category while ${count} product(s) are assigned to it.`
      );
    }
    const info = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    if (info.changes === 0) {
      throw new HttpError(404, 'Category not found.');
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// Order management
router.get('/orders', (req, res) => {
  const db = getDb();
  const status = String(req.query.status ?? '').trim();
  const where = status ? 'WHERE order_status = ?' : '';
  const params = status ? [status] : [];

  const orders = db
    .prepare(`SELECT * FROM orders ${where} ORDER BY created_at DESC, id DESC`)
    .all(...params) as any[];

  const hydrated = orders.map((order) => {
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    return {
      id: order.id,
      orderNumber: order.order_number,
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      customerPhone: order.customer_phone,
      division: order.division,
      district: order.district,
      area: order.area,
      address: order.address,
      deliveryMethod: order.delivery_method,
      deliveryFee: order.delivery_fee,
      subtotal: order.subtotal,
      discountAmount: order.discount_amount,
      total: order.total,
      paymentMethod: order.payment_method,
      paymentStatus: order.payment_status,
      paymentSandboxRef: order.payment_sandbox_ref,
      orderStatus: order.order_status,
      createdAt: order.created_at,
      items,
    };
  });

  res.json({ orders: hydrated });
});

const updateOrderStatusSchema = z.object({
  orderStatus: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
  paymentStatus: z
    .enum([
      'pending',
      'sandbox_awaiting',
      'sandbox_authorized',
      'sandbox_cancelled',
      'paid',
      'failed',
    ])
    .optional(),
  note: z.string().trim().max(250).optional(),
});

router.patch('/orders/:id/status', validateBody(updateOrderStatusSchema), (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { orderStatus, paymentStatus, note } = req.body;
    const db = getDb();

    const existing = db.prepare('SELECT id, payment_status FROM orders WHERE id = ?').get(id) as
      | { id: number; payment_status: string }
      | undefined;

    if (!existing) {
      throw new HttpError(404, 'Order not found.');
    }

    runInTransaction((tx) => {
      tx.prepare(
        "UPDATE orders SET order_status = ?, payment_status = ?, updated_at = datetime('now') WHERE id = ?"
      ).run(orderStatus, paymentStatus ?? existing.payment_status, id);

      tx.prepare(
        'INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)'
      ).run(
        id,
        orderStatus,
        note?.trim() || `Order status updated to "${orderStatus}" by admin.`
      );
    });

    res.json({ updated: true, orderStatus, paymentStatus: paymentStatus ?? existing.payment_status });
  } catch (err) {
    next(err);
  }
});

// Customers list
router.get('/customers', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.division, u.district, u.area, u.created_at,
              COUNT(o.id) AS order_count,
              COALESCE(SUM(CASE WHEN o.order_status != 'cancelled' THEN o.total ELSE 0 END), 0) AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    )
    .all() as Array<{
    id: number;
    name: string;
    email: string;
    phone: string;
    role: string;
    division: string;
    district: string;
    area: string;
    created_at: string;
    order_count: number;
    total_spent: number;
  }>;

  res.json({
    customers: rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      phone: r.phone,
      role: r.role,
      division: r.division,
      district: r.district,
      area: r.area,
      createdAt: r.created_at,
      orderCount: r.order_count,
      totalSpent: r.total_spent,
    })),
  });
});

export default router;
