# NumanX — Upgrade Your Tech Life.

A modern, full-stack Bangladeshi technology e-commerce storefront and administration platform built with React, TypeScript, Vite, Tailwind CSS, Express, and SQLite.

---

## Screenshots

## Screenshots

### Storefront Homepage
![NumanX Storefront Homepage](docs/screenshots/homepage.png)

### Product Catalog & Multi-Faceted Filtering
![NumanX Product Catalog](docs/screenshots/catalog.png)

### Admin Analytics & Operations Console
![NumanX Admin Dashboard](docs/screenshots/admin-dashboard.png)

---
## Overview & Key Features

### Storefront & Discovery
- **Minimalist High-Craft UI**: Responsive desktop, tablet, and mobile layouts with an accessible light neutral palette (`#F7F8FA` / `#FFFFFF`) and brand accent (`#0062FF`).
- **13 Dedicated Product Departments**: `Desktop & Laptop`, `Laptop`, `Desktop PC`, `Components`, `Monitor`, `Smartphone`, `Tablet`, `Gaming`, `Accessories`, `Networking`, `Software`, `Office Equipment`, and `Camera`.
- **Advanced Product Listing (`/products`, `/category/:slug`)**: Grid and list layouts, sidebar category tree, brand multi-select, BDT price range filter, stock availability filter, rating filter, multi-mode sorting, and pagination.
- **Side-by-Side Comparison (`/compare`)**: Compare specifications, pricing, warranty coverage, and ratings for up to 4 products.
- **Product Details (`/product/:slug`)**: Interactive multi-image gallery, regular & discounted BDT pricing, 0% EMI breakdown info, technical specifications table, warranty details, verified buyer reviews, and related recommendations.

### Shopping, Checkout & Bangladesh Localization
- **Currency & Address Format**: Native Bangladeshi Taka (`৳`) formatting, 8 divisions, district/area address fields, and `+880` Bangladesh mobile number validation (`013`–`019` prefixes).
- **Delivery Calculation**: Dhaka Metro express shipping (`৳60`), Dhaka Sub-Urban courier (`৳100`), Nationwide courier shipping (`৳130`), and automatic free delivery on orders `৳50,000+`.
- **Demo Contact & Portfolio Locations (`/contact`, `/about`, `/info/showrooms`)**: Clearly labeled fictional demo contact details (`+880 1700-000000`, `demo@numanx.example`, `10:00 AM – 8:00 PM`) and **Demo Showroom Locations** (`Dhaka`, `Chattogram`, `Sylhet`, `Rajshahi`) with explicit portfolio notices (no physical stores or street addresses).
- **Cart, Wishlist & Coupons**: Persistent guest + authenticated cart and wishlist synchronization, coupon validation (`TECHFEST500`, `DHAKA1000`, `NOVATECH5`), and real-time order total breakdown.
- **Order History & Tracking (`/track-order`, `/account`)**: Order confirmation pages, customer order history, and status timeline tracking.

### Admin Dashboard (`/admin`)
- **Analytics Overview**: Revenue KPIs, order counts, customer totals, low-stock alerts, daily revenue trend area chart, sales-by-category bar chart, and payment mix donut chart.
- **Operations Management**: CRUD workflows for Products, Categories, Orders (status & courier updates), Inventory stock adjustments, and Customer records.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 7, Tailwind CSS v4, React Router v7, Lucide React, Recharts |
| **Backend** | Node.js (`v22+`), Express 4, TypeScript (`tsx`), Zod, `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors` |
| **Database** | SQLite via Node.js native `node:sqlite` (`DatabaseSync` with WAL mode & foreign key enforcement) |
| **Testing** | Node.js test assertions (`backend/tests/api.test.mjs`) |

---

## Project Structure

```text
.
├── backend/
│   ├── .env.example          # Environment configuration template (never commit real .env)
│   ├── package.json
│   ├── src/
│   │   ├── config/env.ts     # Environment validation & config
│   │   ├── db/               # SQLite schema, connection, and auto-seed utilities
│   │   ├── middleware/       # JWT auth guards & error handler
│   │   ├── routes/           # Auth, catalog, cart, wishlist, orders, newsletter & admin routes
│   │   ├── services/         # Payment sandbox adapter
│   │   └── utils/            # Password hashing, JWT & BD phone/formatting helpers
│   └── tests/api.test.mjs    # End-to-end API integration test script
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts        # Vite config with /api proxy to localhost:5000
│   └── src/
│       ├── components/       # Header, mega menu, product cards, footer, SVG brand logo
│       ├── context/          # Auth, Cart, Wishlist & Compare state providers
│       ├── pages/            # Storefront & Admin dashboard pages
│       ├── services/         # Typed REST API client
│       └── utils/            # Currency & branding formatters
├── docs/screenshots/         # UI preview images for documentation
├── .gitignore
└── package.json              # Root scripts for install, dev & build
```

> **Note on Local Database Files**: SQLite database files (`backend/data/*.db`, `*.db-wal`, `*.db-shm`) are intentionally excluded by `.gitignore` so local test orders and user records are never committed to GitHub.

---

## Installation & Setup

### Prerequisites
- **Node.js `v22.5+`** (required for built-in `node:sqlite`)
- **npm** (`v10+`)

### 1. Clone & Install Dependencies
```bash
git clone <your-repository-url>
cd <repository-folder>
npm run install:all
```

### 2. Configure Environment Variables
Copy the backend environment template and customize secrets for your environment:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
- `NODE_ENV`: `development` for local runs, `production` for deployed environments.
- `PORT`: Backend server port (default `5000`).
- `JWT_SECRET`: **Required in production.** Set a long, cryptographically random string before deploying.
- `DB_PATH`: Path to the SQLite database file (default `./data/novatech.db`).
- `CORS_ORIGIN`: Allowed frontend origin (default `http://localhost:5173`).
- `SEED_ADMIN_PASSWORD` / `SEED_CUSTOMER_PASSWORD`: Optional passwords used when seeding an empty database (required in `NODE_ENV=production` if initializing a fresh database).

---

## Running the Application

### Development Mode (Frontend + Backend Together)
Runs Express API (`http://localhost:5000`) and Vite Dev Server (`http://localhost:5173`) concurrently:
```bash
npm run dev
```

- **Storefront**: `http://localhost:5173`
- **Admin Console**: `http://localhost:5173/admin`
- **Health Check**: `http://localhost:5000/api/health`

### Run Backend and Frontend Separately
```bash
# Terminal 1 — Backend API
npm run dev:backend

# Terminal 2 — Frontend Vite Dev Server
npm run dev:frontend
```

### Production Build & Start
```bash
# Build backend TypeScript (backend/dist) and frontend bundle (frontend/dist)
npm run build

# Start compiled backend server (ensure NODE_ENV=production and JWT_SECRET are set)
npm run start
```

### API Integration Tests
With the backend server running (`npm run dev:backend`):
```bash
npm run test:api
```

### Database Initialization
On first startup against an empty database, the backend initializes tables and seeds starter categories, products, and sample accounts automatically. To intentionally reset and re-seed a local database, use `npm run seed --prefix backend -- --force` (**warning:** `--force` clears all existing tables).

---

## Demo & Authentication Access

For repository security, default account passwords are **not** published in documentation or compiled into production frontend bundles (`vite build`):

1. **Create a Customer Account**: Register any account on `/register` using a valid Bangladesh `+880` phone number.
2. **Local Development Quick Login**: When running in local development mode (`npm run dev`), the `/login` page includes **Dev Only** quick-sign-in buttons (**Demo Customer** and **Demo Admin**) rendered only when `import.meta.env.DEV` is enabled.
3. **Custom Seed Credentials**: Before initializing a fresh database, define custom `SEED_ADMIN_PASSWORD` and `SEED_CUSTOMER_PASSWORD` values in `backend/.env` — never use default seed passwords on a public deployment.

---

## Payment Integration Limitations (bKash & Nagad)

- **Cash on Delivery (`cod`)**: Fully functional end-to-end and immediately records new orders.
- **bKash (`bkash_sandbox`) & Nagad (`nagad_sandbox`)**: Currently implemented as an explicitly labeled **Sandbox / Placeholder Integration** (`backend/src/services/paymentSandbox.ts`). Selecting bKash or Nagad during checkout generates a structured test reference (`BKASH-SANDBOX-...` or `NAGAD-SANDBOX-...`) for verifying checkout states and admin order workflows.
- **No Real Money Is Processed**: Live tokenized checkout / PGW API requests and webhook signature verification require official merchant credentials (`BKASH_APP_KEY`, `BKASH_APP_SECRET`, `BKASH_USERNAME`, `BKASH_PASSWORD`, `NAGAD_MERCHANT_ID`, `NAGAD_PUBLIC_KEY`, `NAGAD_PRIVATE_KEY`) and switching out the sandbox adapter prior to production launch.
