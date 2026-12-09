import { Router } from 'express';
import { getDb } from '../db/connection.js';
import { HttpError } from '../middleware/errorHandler.js';

const router = Router();

interface CategoryRow {
  id: number;
  name: string;
  slug: string;
  parent_slug: string | null;
  description: string;
  image_url: string;
  icon_name: string;
  display_order: number;
  subcategories_json: string;
  product_count?: number;
}

export function formatCategory(row: CategoryRow) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    parentSlug: row.parent_slug,
    description: row.description,
    imageUrl: row.image_url,
    iconName: row.icon_name,
    displayOrder: row.display_order,
    subcategories: JSON.parse(row.subcategories_json || '[]') as string[],
    productCount: row.product_count ?? 0,
  };
}

router.get('/', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM products p
         LEFT JOIN categories child ON child.id = p.category_id
         WHERE p.category_id = c.id OR child.parent_slug = c.slug) AS product_count
       FROM categories c
       ORDER BY c.display_order ASC, c.id ASC`
    )
    .all() as unknown as CategoryRow[];

  res.json({ categories: rows.map(formatCategory) });
});

router.get('/:slug', (req, res, next) => {
  try {
    const db = getDb();
    const row = db
      .prepare(
        `SELECT c.*,
          (SELECT COUNT(*) FROM products p
           LEFT JOIN categories child ON child.id = p.category_id
           WHERE p.category_id = c.id OR child.parent_slug = c.slug) AS product_count
         FROM categories c WHERE c.slug = ?`
      )
      .get(String(req.params.slug)) as unknown as CategoryRow | undefined;

    if (!row) {
      throw new HttpError(404, 'Category not found.');
    }

    res.json({ category: formatCategory(row) });
  } catch (err) {
    next(err);
  }
});

export default router;
