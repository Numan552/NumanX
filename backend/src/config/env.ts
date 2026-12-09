import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '../..');

const DEV_FALLBACK_JWT_SECRET = 'novatech-bd-dev-secret-change-in-production';
const configuredJwtSecret = process.env.JWT_SECRET?.trim();

if (
  process.env.NODE_ENV === 'production' &&
  (!configuredJwtSecret || configuredJwtSecret === DEV_FALLBACK_JWT_SECRET)
) {
  throw new Error('JWT_SECRET environment variable must be set to a strong secret in production.');
}

export const env = {
  port: Number(process.env.PORT ?? 5000),
  jwtSecret: configuredJwtSecret || DEV_FALLBACK_JWT_SECRET,
  dbPath: path.resolve(backendRoot, process.env.DB_PATH ?? './data/novatech.db'),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  paymentMode: (process.env.PAYMENT_MODE ?? 'sandbox') as 'sandbox' | 'live',
  bkashConfigured: Boolean(process.env.BKASH_APP_KEY && process.env.BKASH_APP_SECRET),
  nagadConfigured: Boolean(process.env.NAGAD_MERCHANT_ID && process.env.NAGAD_PRIVATE_KEY),
};
