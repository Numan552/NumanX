import { Router } from 'express';
import { z } from 'zod';
import { getDb, runInTransaction } from '../db/connection.js';
import { optionalAuth, requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { HttpError } from '../middleware/errorHandler.js';
import { normalizeBdPhone, resolveDeliveryOption } from '../utils/bdValidation.js';
import { generateOrderNumber } from '../utils/slug.js';
import {
  getPaymentGatewayStatus,
  initiatePaymentStructure,
} from '../services/paymentSandbox.js';

const router = Router();

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Full name is required').max(100),
  customerEmail: z.string().trim().email('Valid email address is required').toLowerCase(),
  customerPhone: z.string().trim().min(10, 'Valid Bangladesh phone number is required'),
  division: z.string().trim().min(2, 'Division is required'),
  district: z.string().trim().min(2, 'District is required'),
  area: z.string().trim().min(2, 'Area / Thana is required'),
  address: z.string().trim().min(5, 'Detailed delivery address is required').max(400),
  deliveryMethod: z.enum([
    'dhaka_express',
    'suburban_courier',
    'nationwide_courier',
    'store_pickup',
  ]),
  paymentMethod: z.enum(['cod', 'bkash_sandbox', 'nagad_sandbox']),
  couponCode: z.string().trim().optional().nullable(),
  notes: z.string().trim().max(500).optional().default(''),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, 'Your cart cannot be empty'),
});

const sandboxActionSchema = z.object({
  action: z.enum(['authorize_sandbox', 'cancel_sandbox']),
  sandboxWalletNumber: z.string().trim().optional(),
});

interface OrderRow {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  division: string;
  district: string;
  area: string;
  address: string;
  delivery_method: string;
  delivery_fee: number;
  subtotal: number;
  discount_amount: number;
  total: number;
  coupon_code: string | null;
  payment_method: 'cod' | 'bkash_sandbox' | 'nagad_sandbox';
  payment_status: string;
  payment_sandbox_ref: string | null;
  order_status: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

function hydrateOrder(order: OrderRow) {
  const db = getDb();
  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(order.id) as Array<{
    id: number;
    product_id: number | null;
    product_name: string;
    product_slug: string;
    product_image: string;
    sku: string;
    unit_price: number;
    quantity: number;
    line_total: number;
  }>;

  const history = db
    .prepare('SELECT status, note, created_at FROM order_status_history WHERE order_id = ? ORDER BY id ASC')
    .all(order.id) as Array<{ status: string; note: string; created_at: string }>;

  return {
    id: order.id,
    orderNumber: order.order_number,
    userId: order.user_id,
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
    couponCode: order.coupon_code,
    paymentMethod: order.payment_method,
    paymentStatus: order.payment_status,
    paymentSandboxRef: order.payment_sandbox_ref,
    orderStatus: order.order_status,
    notes: order.notes,
    createdAt: order.created_at,
    updatedAt: order.updated_at,
    items: items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      productSlug: item.product_slug,
      productImage: item.product_image,
      sku: item.sku,
      unitPrice: item.unit_price,
      quantity: item.quantity,
      lineTotal: item.line_total,
    })),
    statusHistory: history.map((h) => ({
      status: h.status,
      note: h.note,
      createdAt: h.created_at,
    })),
  };
}

router.get('/payment-gateways', (_req, res) => {
  res.json(getPaymentGatewayStatus());
});

function maskOrderPii(hydrated: ReturnType<typeof hydrateOrder>) {
  const maskedPhone =
    hydrated.customerPhone.length > 6
      ? `${hydrated.customerPhone.slice(0, 6)}****${hydrated.customerPhone.slice(-2)}`
      : '****';
  const [localPart, domain] = hydrated.customerEmail.split('@');
  const maskedEmail =
    localPart && domain ? `${localPart.slice(0, 1)}***@${domain}` : '***';
  return {
    ...hydrated,
    customerPhone: maskedPhone,
    customerEmail: maskedEmail,
    address: `${hydrated.area}, ${hydrated.district}`,
  };
}

router.get('/track', optionalAuth, (req: AuthenticatedRequest, res, next) => {
  try {
    const orderNumber = String(req.query.orderNumber ?? '').trim().toUpperCase();
    const phoneInput = String(req.query.phone ?? '').trim();

    if (!orderNumber) {
      throw new HttpError(400, 'Please enter your Order Number (e.g. NTB-261209-XXXX).');
    }

    const db = getDb();
    const order = db
      .prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?')
      .get(orderNumber) as unknown as OrderRow | undefined;

    if (!order) {
      throw new HttpError(404, `No order found matching "${orderNumber}".`);
    }

    let phoneVerified = false;
    if (phoneInput) {
      const normalized = normalizeBdPhone(phoneInput);
      if (!normalized || normalized !== order.customer_phone) {
        throw new HttpError(403, 'Phone number does not match this order.');
      }
      phoneVerified = true;
    }

    const isOwnerOrAdmin =
      req.user?.role === 'admin' || (req.user?.userId && order.user_id === req.user.userId);
    const hydrated = hydrateOrder(order);

    res.json({
      order: isOwnerOrAdmin || phoneVerified ? hydrated : maskOrderPii(hydrated),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/my', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC')
    .all(req.user!.userId) as unknown as OrderRow[];

  res.json({ orders: rows.map(hydrateOrder) });
});

router.get('/:orderNumber', optionalAuth, (req: AuthenticatedRequest, res, next) => {
  try {
    const db = getDb();
    const order = db
      .prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?')
      .get(String(req.params.orderNumber).toUpperCase()) as unknown as OrderRow | undefined;

    if (!order) {
      throw new HttpError(404, 'Order not found.');
    }

    const isOwnerOrAdmin =
      req.user?.role === 'admin' || (req.user?.userId && order.user_id === req.user.userId);
    const hydrated = hydrateOrder(order);

    res.json({ order: isOwnerOrAdmin ? hydrated : maskOrderPii(hydrated) });
  } catch (err) {
    next(err);
  }
});

router.post('/', optionalAuth, validateBody(createOrderSchema), (req: AuthenticatedRequest, res, next) => {
  try {
    const payload = req.body;
    const normalizedPhone = normalizeBdPhone(payload.customerPhone);
    if (!normalizedPhone) {
      throw new HttpError(
        400,
        'Invalid Bangladesh mobile number. Use format +8801XXXXXXXXX or 01XXXXXXXXX.'
      );
    }

    const result = runInTransaction((tx) => {
      let subtotal = 0;
      const verifiedItems: Array<{
        productId: number;
        name: string;
        slug: string;
        image: string;
        sku: string;
        unitPrice: number;
        quantity: number;
        lineTotal: number;
      }> = [];

      for (const reqItem of payload.items as Array<{ productId: number; quantity: number }>) {
        const product = tx
          .prepare(
            'SELECT id, name, slug, sku, price, discount_price, stock, availability_status, images_json FROM products WHERE id = ?'
          )
          .get(reqItem.productId) as
          | {
              id: number;
              name: string;
              slug: string;
              sku: string;
              price: number;
              discount_price: number | null;
              stock: number;
              availability_status: string;
              images_json: string;
            }
          | undefined;

        if (!product) {
          throw new HttpError(404, `Product #${reqItem.productId} no longer exists.`);
        }
        if (product.availability_status === 'out_of_stock' || product.stock < reqItem.quantity) {
          throw new HttpError(
            400,
            `Insufficient stock for ${product.name}. Available: ${product.stock}.`
          );
        }

        const unitPrice = product.discount_price ?? product.price;
        const lineTotal = unitPrice * reqItem.quantity;
        subtotal += lineTotal;
        const images = JSON.parse(product.images_json || '[]') as string[];

        verifiedItems.push({
          productId: product.id,
          name: product.name,
          slug: product.slug,
          image: images[0] ?? '/images/prod-ultrabook.jpg',
          sku: product.sku,
          unitPrice,
          quantity: reqItem.quantity,
          lineTotal,
        });

        const nextStock = product.stock - reqItem.quantity;
        const nextAvailability =
          nextStock === 0 ? 'out_of_stock' : nextStock <= 5 ? 'low_stock' : 'in_stock';

        tx.prepare(
          'UPDATE products SET stock = ?, sold_count = sold_count + ?, availability_status = ? WHERE id = ?'
        ).run(nextStock, reqItem.quantity, nextAvailability, product.id);
      }

      let discountAmount = 0;
      let appliedCoupon: string | null = null;
      if (payload.couponCode) {
        const code = String(payload.couponCode).trim().toUpperCase();
        const coupon = tx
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
          throw new HttpError(400, 'Invalid coupon code.');
        }
        if (subtotal < coupon.min_order) {
          throw new HttpError(
            400,
            `Coupon ${coupon.code} requires minimum order ৳${coupon.min_order.toLocaleString('en-US')}.`
          );
        }
        discountAmount =
          coupon.discount_type === 'percent'
            ? Math.round((subtotal * coupon.discount_value) / 100)
            : coupon.discount_value;
        if (coupon.max_discount !== null) {
          discountAmount = Math.min(discountAmount, coupon.max_discount);
        }
        discountAmount = Math.min(discountAmount, subtotal);
        appliedCoupon = coupon.code;
      }

      const deliveryOption = resolveDeliveryOption(
        payload.district,
        payload.deliveryMethod,
        subtotal
      );
      const total = Math.max(0, subtotal - discountAmount + deliveryOption.fee);

      const orderNumber = generateOrderNumber();
      const paymentInit = initiatePaymentStructure(payload.paymentMethod, orderNumber);
      const initialOrderStatus = payload.paymentMethod === 'cod' ? 'confirmed' : 'pending';

      const orderInsert = tx
        .prepare(
          `INSERT INTO orders (
             order_number, user_id, customer_name, customer_email, customer_phone,
             division, district, area, address, delivery_method, delivery_fee,
             subtotal, discount_amount, total, coupon_code,
             payment_method, payment_status, payment_sandbox_ref, order_status, notes
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          orderNumber,
          req.user?.userId ?? null,
          payload.customerName,
          payload.customerEmail,
          normalizedPhone,
          payload.division,
          payload.district,
          payload.area,
          payload.address,
          payload.deliveryMethod,
          deliveryOption.fee,
          subtotal,
          discountAmount,
          total,
          appliedCoupon,
          payload.paymentMethod,
          paymentInit.paymentStatus,
          paymentInit.sandboxReference,
          initialOrderStatus,
          payload.notes ?? ''
        );

      const orderId = Number(orderInsert.lastInsertRowid);
      const insertItem = tx.prepare(
        `INSERT INTO order_items (
           order_id, product_id, product_name, product_slug, product_image,
           sku, unit_price, quantity, line_total
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );

      for (const item of verifiedItems) {
        insertItem.run(
          orderId,
          item.productId,
          item.name,
          item.slug,
          item.image,
          item.sku,
          item.unitPrice,
          item.quantity,
          item.lineTotal
        );
      }

      tx.prepare(
        'INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)'
      ).run(
        orderId,
        initialOrderStatus,
        payload.paymentMethod === 'cod'
          ? 'Order placed and confirmed with Cash on Delivery.'
          : `Order placed. ${paymentInit.sandboxNotice}`
      );

      if (req.user?.userId) {
        tx.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.userId);
      }

      const createdOrder = tx
        .prepare('SELECT * FROM orders WHERE id = ?')
        .get(orderId) as unknown as OrderRow;

      return {
        order: hydrateOrder(createdOrder),
        payment: paymentInit,
      };
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * Explicit sandbox-only endpoint for testing bKash/Nagad sandbox checkout states.
 * Never marks an order as real 'paid' — marks 'sandbox_authorized' or 'sandbox_cancelled'.
 */
router.post(
  '/:orderNumber/sandbox-payment',
  optionalAuth,
  validateBody(sandboxActionSchema),
  (req, res, next) => {
    try {
      const db = getDb();
      const order = db
        .prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?')
        .get(String(req.params.orderNumber).toUpperCase()) as unknown as OrderRow | undefined;

      if (!order) {
        throw new HttpError(404, 'Order not found.');
      }

      if (order.payment_method === 'cod') {
        throw new HttpError(400, 'Cash on Delivery orders do not use sandbox wallet authorization.');
      }

      const { action } = req.body as { action: 'authorize_sandbox' | 'cancel_sandbox' };
      const providerLabel = order.payment_method === 'bkash_sandbox' ? 'bKash' : 'Nagad';

      if (action === 'authorize_sandbox') {
        runInTransaction((tx) => {
          tx.prepare(
            "UPDATE orders SET payment_status = 'sandbox_authorized', order_status = 'confirmed', updated_at = datetime('now') WHERE id = ?"
          ).run(order.id);

          tx.prepare(
            'INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)'
          ).run(
            order.id,
            'confirmed',
            `[SANDBOX TEST ONLY] ${providerLabel} sandbox payment authorization recorded (Ref: ${order.payment_sandbox_ref}). No real funds transferred.`
          );
        });
      } else {
        runInTransaction((tx) => {
          tx.prepare(
            "UPDATE orders SET payment_status = 'sandbox_cancelled', updated_at = datetime('now') WHERE id = ?"
          ).run(order.id);

          tx.prepare(
            'INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)'
          ).run(
            order.id,
            order.order_status,
            `[SANDBOX TEST ONLY] ${providerLabel} sandbox checkout cancelled by user. Order remains awaiting payment.`
          );
        });
      }

      const updated = db
        .prepare('SELECT * FROM orders WHERE id = ?')
        .get(order.id) as unknown as OrderRow;

      res.json({
        sandboxOnly: true,
        notice:
          'Sandbox payment state updated for integration testing. Configure live merchant credentials in backend/.env before accepting real payments.',
        order: hydrateOrder(updated),
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
