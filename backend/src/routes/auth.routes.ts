import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/connection.js';
import { hashPassword, signToken, verifyPassword } from '../utils/authHelpers.js';
import { normalizeBdPhone } from '../utils/bdValidation.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { HttpError } from '../middleware/errorHandler.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  phone: z.string().trim().min(10, 'Enter a valid Bangladesh mobile number'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  division: z.string().trim().optional().default('Dhaka'),
  district: z.string().trim().optional().default('Dhaka'),
  area: z.string().trim().optional().default(''),
  address: z.string().trim().optional().default(''),
});

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(10),
  division: z.string().trim().min(2),
  district: z.string().trim().min(2),
  area: z.string().trim().max(100),
  address: z.string().trim().max(300),
});

interface UserRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  password_hash: string;
  role: 'customer' | 'admin';
  division: string;
  district: string;
  area: string;
  address: string;
  created_at: string;
}

function sanitizeUser(user: UserRow) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    division: user.division,
    district: user.district,
    area: user.area,
    address: user.address,
    createdAt: user.created_at,
  };
}

router.post('/register', validateBody(registerSchema), async (req, res, next) => {
  try {
    const { name, email, phone, password, division, district, area, address } = req.body;
    const normalizedPhone = normalizeBdPhone(phone);
    if (!normalizedPhone) {
      throw new HttpError(
        400,
        'Invalid Bangladesh mobile number. Use format +8801XXXXXXXXX or 01XXXXXXXXX.'
      );
    }

    const db = getDb();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      throw new HttpError(409, 'An account with this email already exists.');
    }

    const passwordHash = await hashPassword(password);
    const result = db
      .prepare(
        `INSERT INTO users (name, email, phone, password_hash, role, division, district, area, address)
         VALUES (?, ?, ?, ?, 'customer', ?, ?, ?, ?)`
      )
      .run(name, email, normalizedPhone, passwordHash, division, district, area, address);

    const user = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(Number(result.lastInsertRowid)) as unknown as UserRow;

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as unknown as
      | UserRow
      | undefined;

    if (!user) {
      throw new HttpError(401, 'Invalid email or password.');
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      throw new HttpError(401, 'Invalid email or password.');
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, (req: AuthenticatedRequest, res, next) => {
  try {
    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.userId) as unknown as
      | UserRow
      | undefined;
    if (!user) {
      throw new HttpError(404, 'User account not found.');
    }
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

router.put(
  '/profile',
  requireAuth,
  validateBody(updateProfileSchema),
  (req: AuthenticatedRequest, res, next) => {
    try {
      const { name, phone, division, district, area, address } = req.body;
      const normalizedPhone = normalizeBdPhone(phone);
      if (!normalizedPhone) {
        throw new HttpError(
          400,
          'Invalid Bangladesh mobile number. Use format +8801XXXXXXXXX or 01XXXXXXXXX.'
        );
      }

      const db = getDb();
      db.prepare(
        `UPDATE users SET name = ?, phone = ?, division = ?, district = ?, area = ?, address = ?
         WHERE id = ?`
      ).run(name, normalizedPhone, division, district, area, address, req.user!.userId);

      const updated = db
        .prepare('SELECT * FROM users WHERE id = ?')
        .get(req.user!.userId) as unknown as UserRow;

      res.json({ user: sanitizeUser(updated) });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
