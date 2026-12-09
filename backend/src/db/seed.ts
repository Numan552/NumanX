import { getDb, runInTransaction } from './connection.js';
import { initializeSchema } from './schema.js';
import { SEED_CATEGORIES, SEED_PRODUCTS } from './seedData.js';
import { hashPassword } from '../utils/authHelpers.js';

export async function seedDatabase(force = false): Promise<void> {
  initializeSchema();
  const db = getDb();

  const existingCategories = (
    db.prepare('SELECT COUNT(*) AS cnt FROM categories').get() as { cnt: number }
  ).cnt;

  if (existingCategories > 0 && !force) {
    return;
  }

  if (force) {
    db.exec(`
      DELETE FROM order_status_history;
      DELETE FROM order_items;
      DELETE FROM orders;
      DELETE FROM wishlist_items;
      DELETE FROM cart_items;
      DELETE FROM reviews;
      DELETE FROM products;
      DELETE FROM categories;
      DELETE FROM coupons;
      DELETE FROM users;
      DELETE FROM newsletter_subscribers;
    `);
  }

  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim() || 'Admin@1234';
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD?.trim() || 'Customer@1234';
  if (
    process.env.NODE_ENV === 'production' &&
    (!process.env.SEED_ADMIN_PASSWORD || !process.env.SEED_CUSTOMER_PASSWORD)
  ) {
    throw new Error(
      'SEED_ADMIN_PASSWORD and SEED_CUSTOMER_PASSWORD must be provided when seeding in production.'
    );
  }

  const adminHash = await hashPassword(adminPassword);
  const customerHash = await hashPassword(customerPassword);

  runInTransaction((tx) => {
    // 1. Users
    const insertUser = tx.prepare(
      `INSERT INTO users (name, email, phone, password_hash, role, division, district, area, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const adminRes = insertUser.run(
      'Tariqul Islam (Admin)',
      'admin@novatechbd.com',
      '+8801711000001',
      adminHash,
      'admin',
      'Dhaka',
      'Dhaka',
      'Banani',
      'House 42, Road 11, Block F, Banani, Dhaka 1213'
    );
    const cust1Res = insertUser.run(
      'Rafiqul Hasan',
      'rafiq@example.com',
      '+8801712345678',
      customerHash,
      'customer',
      'Dhaka',
      'Dhaka',
      'Dhanmondi',
      'Apartment 4B, House 18, Road 9/A, Dhanmondi, Dhaka 1209'
    );
    const cust2Res = insertUser.run(
      'Nusrat Jahan',
      'nusrat@example.com',
      '+8801819876543',
      customerHash,
      'customer',
      'Chattogram',
      'Chattogram',
      'Nasirabad',
      'Plot 25, CDA Avenue, East Nasirabad, Chattogram 4000'
    );
    const cust3Res = insertUser.run(
      'Mahmudul Karim',
      'mahmud@example.com',
      '+8801911223344',
      customerHash,
      'customer',
      'Sylhet',
      'Sylhet',
      'Zindabazar',
      '14 Blue Water Tower Lane, Zindabazar, Sylhet 3100'
    );

    const cust1Id = Number(cust1Res.lastInsertRowid);
    const cust2Id = Number(cust2Res.lastInsertRowid);
    const cust3Id = Number(cust3Res.lastInsertRowid);
    void adminRes;

    // 2. Categories (All 13 categories)
    const categoryIdBySlug = new Map<string, number>();
    const insertCategory = tx.prepare(
      `INSERT INTO categories (name, slug, parent_slug, description, image_url, icon_name, display_order, subcategories_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const cat of SEED_CATEGORIES) {
      const res = insertCategory.run(
        cat.name,
        cat.slug,
        cat.parentSlug,
        cat.description,
        cat.imageUrl,
        cat.iconName,
        cat.displayOrder,
        JSON.stringify(cat.subcategories)
      );
      categoryIdBySlug.set(cat.slug, Number(res.lastInsertRowid));
    }

    // 3. Products
    const productBySlug = new Map<string, { id: number; name: string; sku: string; price: number; image: string }>();
    const insertProduct = tx.prepare(
      `INSERT INTO products (
        name, slug, sku, brand, category_id, price, discount_price, stock,
        availability_status, rating_avg, review_count, sold_count,
        short_specs_json, specifications_json, description, images_json,
        warranty, emi_months, is_featured, is_latest, is_bestseller, is_special_offer, is_recommended
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const prod of SEED_PRODUCTS) {
      const categoryId = categoryIdBySlug.get(prod.categorySlug);
      if (!categoryId) {
        throw new Error(`Missing category for slug ${prod.categorySlug}`);
      }
      const res = insertProduct.run(
        prod.name,
        prod.slug,
        prod.sku,
        prod.brand,
        categoryId,
        prod.price,
        prod.discountPrice,
        prod.stock,
        prod.availabilityStatus,
        0,
        0,
        prod.soldCount,
        JSON.stringify(prod.shortSpecs),
        JSON.stringify(prod.specifications),
        prod.description,
        JSON.stringify(prod.images),
        prod.warranty,
        prod.emiMonths,
        prod.isFeatured ? 1 : 0,
        prod.isLatest ? 1 : 0,
        prod.isBestseller ? 1 : 0,
        prod.isSpecialOffer ? 1 : 0,
        prod.isRecommended ? 1 : 0
      );
      productBySlug.set(prod.slug, {
        id: Number(res.lastInsertRowid),
        name: prod.name,
        sku: prod.sku,
        price: prod.discountPrice ?? prod.price,
        image: prod.images[0],
      });
    }

    // 4. Reviews (realistic Bangladeshi buyer reviews + automatic rating averages)
    const sampleReviews = [
      {
        slug: 'asus-rog-strix-g16-i7-13650hx-rtx4050',
        userId: cust1Id,
        author: 'Rafiqul Hasan',
        rating: 5,
        title: 'Best thermal performance for Dhaka summers',
        comment:
          'Picked up from Banani showroom. Even during 3-hour Unreal Engine compiles and Valorant, fans stay controlled and the 165Hz 16:10 panel looks sharp.',
      },
      {
        slug: 'asus-rog-strix-g16-i7-13650hx-rtx4050',
        userId: cust2Id,
        author: 'Nusrat Jahan',
        rating: 5,
        title: 'Delivered to Chattogram in 48 hours safely',
        comment:
          'Packaging had double bubble wrap and official ASUS seal was intact. Cash discount saved almost 10,000 Taka.',
      },
      {
        slug: 'apple-macbook-air-13-m3-16gb-256gb',
        userId: cust1Id,
        author: 'Rafiqul Hasan',
        rating: 5,
        title: '16GB base RAM makes all the difference',
        comment:
          'Runs Docker, VS Code, and Figma smoothly all day on a single charge during travel between Dhaka and Sylhet.',
      },
      {
        slug: 'novacraft-ryzen-5-7600-rtx-4060-gaming-pc',
        userId: cust3Id,
        author: 'Mahmudul Karim',
        rating: 5,
        title: 'Super clean cable management and XMP pre-enabled',
        comment:
          'NovaTech engineers sent stress-test screenshots before shipping to Sylhet. Plugged in and worked right out of the box.',
      },
      {
        slug: 'msi-g274qpf-qd-27-wqhd-170hz-monitor',
        userId: cust2Id,
        author: 'Nusrat Jahan',
        rating: 5,
        title: 'Zero dead pixels & vibrant Quantum Dot colors',
        comment:
          'Checked in-store before dispatch. Fantastic upgrade from 1080p for both photo grading and Apex Legends.',
      },
      {
        slug: 'samsung-galaxy-s24-ultra-5g-12-256gb',
        userId: cust1Id,
        author: 'Rafiqul Hasan',
        rating: 4,
        title: 'Anti-reflective screen is incredible outdoors',
        comment:
          'Using it in bright sunlight in Dhaka is effortless. Battery easily lasts a full busy workday.',
      },
      {
        slug: 'tp-link-archer-ax73-ax5400-wifi-6-router',
        userId: cust3Id,
        author: 'Mahmudul Karim',
        rating: 5,
        title: 'Covers our entire 2200 sqft flat cleanly',
        comment:
          'No more drops in the back bedrooms even through two brick walls. Ping stayed steady at 14ms.',
      },
      {
        slug: 'epson-ecotank-l3250-wifi-all-in-one-printer',
        userId: cust2Id,
        author: 'Nusrat Jahan',
        rating: 5,
        title: 'Incredibly economical for study & office prints',
        comment:
          'Printed over 1,200 color worksheets already and the ink tanks barely dropped 15%. Wi-Fi setup took 2 minutes.',
      },
    ];

    const insertReview = tx.prepare(
      `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified_purchase)
       VALUES (?, ?, ?, ?, ?, ?, 1)`
    );
    for (const r of sampleReviews) {
      const prod = productBySlug.get(r.slug);
      if (prod) {
        insertReview.run(prod.id, r.userId, r.author, r.rating, r.title, r.comment);
      }
    }

    // Seed baseline ratings for all products so rating filters (4★+, 3★+) work realistically across catalog
    for (const prod of SEED_PRODUCTS) {
      const entry = productBySlug.get(prod.slug)!;
      const revStats = tx
        .prepare('SELECT AVG(rating) AS avg_r, COUNT(*) AS cnt FROM reviews WHERE product_id = ?')
        .get(entry.id) as { avg_r: number | null; cnt: number };

      if (revStats.cnt > 0 && revStats.avg_r !== null) {
        tx.prepare('UPDATE products SET rating_avg = ?, review_count = ? WHERE id = ?').run(
          Number(revStats.avg_r.toFixed(2)),
          revStats.cnt,
          entry.id
        );
      } else {
        // Seed 1 realistic initial verified buyer rating for catalog completeness
        const seededRating = prod.soldCount > 60 ? 5 : prod.soldCount > 30 ? 4 : 4;
        insertReview.run(
          entry.id,
          cust1Id,
          'Verified NovaTech Buyer',
          seededRating,
          'Authentic product & prompt delivery',
          `Genuine ${prod.brand} product with sealed official packaging and reliable warranty support.`
        );
        tx.prepare('UPDATE products SET rating_avg = ?, review_count = 1 WHERE id = ?').run(
          seededRating,
          entry.id
        );
      }
    }

    // 5. Coupons
    tx.prepare(
      `INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount, active)
       VALUES
         ('NOVATECH5', 'percent', 5, 10000, 5000, 1),
         ('TECHFEST500', 'fixed', 500, 5000, 500, 1),
         ('DHAKA1000', 'fixed', 1000, 25000, 1000, 1)`
    ).run();

    // 6. Seed realistic historical orders for Admin Analytics & Customer Order History
    const historicalOrders = [
      {
        orderNumber: 'NTB-261201-A1B2C3',
        userId: cust1Id,
        name: 'Rafiqul Hasan',
        email: 'rafiq@example.com',
        phone: '+8801712345678',
        division: 'Dhaka',
        district: 'Dhaka',
        area: 'Dhanmondi',
        address: 'Apartment 4B, House 18, Road 9/A, Dhanmondi, Dhaka 1209',
        deliveryMethod: 'dhaka_express',
        deliveryFee: 0,
        paymentMethod: 'cod',
        paymentStatus: 'paid',
        sandboxRef: null,
        orderStatus: 'delivered',
        daysAgo: 8,
        items: [
          { slug: 'apple-macbook-air-13-m3-16gb-256gb', qty: 1 },
          { slug: 'logitech-mx-master-3s-wireless-mouse', qty: 1 },
        ],
      },
      {
        orderNumber: 'NTB-261203-D4E5F6',
        userId: cust2Id,
        name: 'Nusrat Jahan',
        email: 'nusrat@example.com',
        phone: '+8801819876543',
        division: 'Chattogram',
        district: 'Chattogram',
        area: 'Nasirabad',
        address: 'Plot 25, CDA Avenue, East Nasirabad, Chattogram 4000',
        deliveryMethod: 'nationwide_courier',
        deliveryFee: 0,
        paymentMethod: 'bkash_sandbox',
        paymentStatus: 'sandbox_authorized',
        sandboxRef: 'BKASH-SANDBOX-NTB-261203-9F11',
        orderStatus: 'delivered',
        daysAgo: 6,
        items: [{ slug: 'asus-rog-strix-g16-i7-13650hx-rtx4050', qty: 1 }],
      },
      {
        orderNumber: 'NTB-261204-G7H8J9',
        userId: cust3Id,
        name: 'Mahmudul Karim',
        email: 'mahmud@example.com',
        phone: '+8801911223344',
        division: 'Sylhet',
        district: 'Sylhet',
        area: 'Zindabazar',
        address: '14 Blue Water Tower Lane, Zindabazar, Sylhet 3100',
        deliveryMethod: 'nationwide_courier',
        deliveryFee: 0,
        paymentMethod: 'nagad_sandbox',
        paymentStatus: 'sandbox_authorized',
        sandboxRef: 'NAGAD-SANDBOX-NTB-261204-7C22',
        orderStatus: 'shipped',
        daysAgo: 4,
        items: [{ slug: 'novacraft-ryzen-5-7600-rtx-4060-gaming-pc', qty: 1 }],
      },
      {
        orderNumber: 'NTB-261206-K1L2M3',
        userId: cust1Id,
        name: 'Rafiqul Hasan',
        email: 'rafiq@example.com',
        phone: '+8801712345678',
        division: 'Dhaka',
        district: 'Dhaka',
        area: 'Dhanmondi',
        address: 'Apartment 4B, House 18, Road 9/A, Dhanmondi, Dhaka 1209',
        deliveryMethod: 'dhaka_express',
        deliveryFee: 60,
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        sandboxRef: null,
        orderStatus: 'processing',
        daysAgo: 2,
        items: [
          { slug: 'samsung-990-pro-1tb-pcie-4-nvme-ssd', qty: 1 },
          { slug: 'keychron-k2-pro-qmk-via-mechanical-keyboard', qty: 1 },
        ],
      },
      {
        orderNumber: 'NTB-261208-N4P5Q6',
        userId: cust2Id,
        name: 'Nusrat Jahan',
        email: 'nusrat@example.com',
        phone: '+8801819876543',
        division: 'Chattogram',
        district: 'Chattogram',
        area: 'Nasirabad',
        address: 'Plot 25, CDA Avenue, East Nasirabad, Chattogram 4000',
        deliveryMethod: 'nationwide_courier',
        deliveryFee: 130,
        paymentMethod: 'bkash_sandbox',
        paymentStatus: 'sandbox_authorized',
        sandboxRef: 'BKASH-SANDBOX-NTB-261208-2A88',
        orderStatus: 'confirmed',
        daysAgo: 1,
        items: [{ slug: 'msi-g274qpf-qd-27-wqhd-170hz-monitor', qty: 1 }],
      },
      {
        orderNumber: 'NTB-261209-R7S8T9',
        userId: cust3Id,
        name: 'Mahmudul Karim',
        email: 'mahmud@example.com',
        phone: '+8801911223344',
        division: 'Dhaka',
        district: 'Gazipur',
        area: 'Tongi',
        address: 'House 7, Station Road, Tongi, Gazipur 1710',
        deliveryMethod: 'suburban_courier',
        deliveryFee: 100,
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        sandboxRef: null,
        orderStatus: 'pending',
        daysAgo: 0,
        items: [
          { slug: 'tp-link-archer-ax73-ax5400-wifi-6-router', qty: 1 },
          { slug: 'epson-ecotank-l3250-wifi-all-in-one-printer', qty: 1 },
        ],
      },
    ];

    for (const ord of historicalOrders) {
      let subtotal = 0;
      const lineItems = ord.items.map((it) => {
        const p = productBySlug.get(it.slug)!;
        const lineTotal = p.price * it.qty;
        subtotal += lineTotal;
        return { ...p, qty: it.qty, lineTotal };
      });
      const total = subtotal + ord.deliveryFee;
      const timestampExpr = `datetime('now', '-${ord.daysAgo} days')`;

      const oRes = tx
        .prepare(
          `INSERT INTO orders (
             order_number, user_id, customer_name, customer_email, customer_phone,
             division, district, area, address, delivery_method, delivery_fee,
             subtotal, discount_amount, total, payment_method, payment_status,
             payment_sandbox_ref, order_status, created_at, updated_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ${timestampExpr}, ${timestampExpr})`
        )
        .run(
          ord.orderNumber,
          ord.userId,
          ord.name,
          ord.email,
          ord.phone,
          ord.division,
          ord.district,
          ord.area,
          ord.address,
          ord.deliveryMethod,
          ord.deliveryFee,
          subtotal,
          total,
          ord.paymentMethod,
          ord.paymentStatus,
          ord.sandboxRef,
          ord.orderStatus
        );

      const orderId = Number(oRes.lastInsertRowid);
      for (const li of lineItems) {
        tx.prepare(
          `INSERT INTO order_items (
             order_id, product_id, product_name, product_slug, product_image,
             sku, unit_price, quantity, line_total
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          orderId,
          li.id,
          li.name,
          ord.items.find((x) => productBySlug.get(x.slug)?.id === li.id)!.slug,
          li.image,
          li.sku,
          li.price,
          li.qty,
          li.lineTotal
        );
      }

      tx.prepare(
        `INSERT INTO order_status_history (order_id, status, note, created_at) VALUES (?, ?, ?, ${timestampExpr})`
      ).run(orderId, ord.orderStatus, `Order recorded with status "${ord.orderStatus}".`);
    }

    // Seed initial cart/wishlist for Rafiq so signed-in experience feels alive
    const pWatch = productBySlug.get('sony-wf-1000xm5-anc-tws-earbuds');
    if (pWatch) {
      tx.prepare('INSERT INTO wishlist_items (user_id, product_id) VALUES (?, ?)').run(
        cust1Id,
        pWatch.id
      );
    }
  });

  console.log('NovaTech BD SQLite database seeded successfully.');
}
