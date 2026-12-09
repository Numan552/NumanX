import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/connection.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
});

router.post('/', validateBody(newsletterSchema), (req, res) => {
  const db = getDb();
  const { email } = req.body;

  const existing = db
    .prepare('SELECT id FROM newsletter_subscribers WHERE email = ?')
    .get(email);

  if (existing) {
    res.json({
      subscribed: true,
      alreadySubscribed: true,
      message: 'You are already subscribed to NumanX deals & tech updates.',
    });
    return;
  }

  db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(email);
  res.status(201).json({
    subscribed: true,
    alreadySubscribed: false,
    message: 'Welcome to NumanX! Curated drops and weekly offers will arrive in your inbox.',
  });
});

export default router;
