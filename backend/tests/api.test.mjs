import assert from 'node:assert/strict';

const BASE = process.env.API_URL || 'http://localhost:5000/api';

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function run() {
  console.log('Running NovaTech BD API integration tests...');

  // 1. Health
  const health = await api('/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.status, 'ok');

  // 2. All 13 categories & non-empty product counts
  const expectedSlugs = [
    'desktop-laptop',
    'laptop',
    'desktop-pc',
    'components',
    'monitor',
    'smartphone',
    'tablet',
    'gaming',
    'accessories',
    'networking',
    'software',
    'office-equipment',
    'camera',
  ];
  const cats = await api('/categories');
  assert.equal(cats.status, 200);
  assert.equal(cats.data.categories.length, 13, 'Expected all 13 categories');
  for (const slug of expectedSlugs) {
    const found = cats.data.categories.find((c) => c.slug === slug);
    assert.ok(found, `Missing category ${slug}`);
    assert.ok(found.productCount > 0, `Category ${slug} should have products`);
    const list = await api(`/products?category=${slug}`);
    assert.equal(list.status, 200);
    assert.ok(list.data.products.length > 0, `Category page ${slug} returned 0 products`);
  }

  // 3. Homepage sections & brand/price/sort/search filters
  const sections = await api('/products/sections');
  assert.equal(sections.status, 200);
  assert.ok(sections.data.featured.length > 0);
  assert.ok(sections.data.latest.length > 0);
  assert.ok(sections.data.bestselling.length > 0);
  assert.ok(sections.data.specialOffers.length > 0);
  assert.ok(sections.data.recommended.length > 0);

  const searchRes = await api('/products?q=ROG&brand=ASUS&sort=price_desc');
  assert.equal(searchRes.status, 200);
  assert.ok(searchRes.data.products.some((p) => p.brand === 'ASUS'));

  const priceFilter = await api('/products?minPrice=10000&maxPrice=30000&availability=in_stock&minRating=4');
  assert.equal(priceFilter.status, 200);
  for (const p of priceFilter.data.products) {
    assert.ok(p.effectivePrice >= 10000 && p.effectivePrice <= 30000);
    assert.equal(p.availabilityStatus, 'in_stock');
  }

  // 4. Product detail & Compare
  const slug = sections.data.featured[0].slug;
  const detail = await api(`/products/${slug}`);
  assert.equal(detail.status, 200);
  assert.ok(detail.data.product.specifications);
  assert.ok(detail.data.relatedProducts.length > 0);
  assert.ok(detail.data.similarProducts.length > 0);

  const compareIds = `${sections.data.featured[0].id},${sections.data.featured[1].id}`;
  const cmp = await api(`/products/compare?ids=${compareIds}`);
  assert.equal(cmp.status, 200);
  assert.equal(cmp.data.products.length, 2);

  // 5. Auth + BD phone validation
  const badPhone = await api('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test User',
      email: `bad_${Date.now()}@example.com`,
      phone: '12345',
      password: 'Password123',
    }),
  });
  assert.equal(badPhone.status, 400);

  const testEmail = `buyer_${Date.now()}@example.com`;
  const reg = await api('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Tanvir Rahman',
      email: testEmail,
      phone: '01715556677',
      password: 'Password123',
      division: 'Dhaka',
      district: 'Dhaka',
      area: 'Uttara',
      address: 'Sector 7, Road 4, House 11',
    }),
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.data.user.phone, '+8801715556677');
  const custToken = reg.data.token;

  // 6. Cart & Wishlist persistence
  const prod = sections.data.bestselling[0];
  const cartAdd = await api('/cart/items', {
    method: 'POST',
    headers: { Authorization: `Bearer ${custToken}` },
    body: JSON.stringify({ productId: prod.id, quantity: 2 }),
  });
  assert.equal(cartAdd.status, 201);
  assert.equal(cartAdd.data.items[0].quantity, 2);

  const wishToggle = await api('/wishlist/toggle', {
    method: 'POST',
    headers: { Authorization: `Bearer ${custToken}` },
    body: JSON.stringify({ productId: prod.id }),
  });
  assert.equal(wishToggle.status, 200);
  assert.equal(wishToggle.data.added, true);

  // 7. Checkout + bKash Sandbox + Order Tracking
  const orderCreate = await api('/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${custToken}` },
    body: JSON.stringify({
      customerName: 'Tanvir Rahman',
      customerEmail: testEmail,
      customerPhone: '01715556677',
      division: 'Dhaka',
      district: 'Dhaka',
      area: 'Uttara',
      address: 'Sector 7, Road 4, House 11',
      deliveryMethod: 'dhaka_express',
      paymentMethod: 'bkash_sandbox',
      couponCode: 'NOVATECH5',
      items: [{ productId: prod.id, quantity: 1 }],
    }),
  });
  assert.equal(orderCreate.status, 201);
  assert.equal(orderCreate.data.order.paymentStatus, 'sandbox_awaiting');
  assert.ok(orderCreate.data.order.paymentSandboxRef.startsWith('BKASH-SANDBOX-'));

  const orderNo = orderCreate.data.order.orderNumber;
  const sbxAuth = await api(`/orders/${orderNo}/sandbox-payment`, {
    method: 'POST',
    body: JSON.stringify({ action: 'authorize_sandbox' }),
  });
  assert.equal(sbxAuth.status, 200);
  assert.equal(sbxAuth.data.order.paymentStatus, 'sandbox_authorized');

  const track = await api(`/orders/track?orderNumber=${orderNo}&phone=01715556677`);
  assert.equal(track.status, 200);
  assert.equal(track.data.order.orderNumber, orderNo);

  // 8. Newsletter
  const news = await api('/newsletter', {
    method: 'POST',
    body: JSON.stringify({ email: `news_${Date.now()}@example.com` }),
  });
  assert.equal(news.status, 201);
  assert.equal(news.data.subscribed, true);

  // 9. Admin login + Dashboard + Product CRUD + Cleanup
  const adminLogin = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: process.env.TEST_ADMIN_EMAIL || 'admin@novatechbd.com',
      password: process.env.TEST_ADMIN_PASSWORD || 'Admin@1234',
    }),
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  const dash = await api('/admin/dashboard', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(dash.status, 200);
  assert.ok(dash.data.kpis.totalRevenue > 0);
  assert.ok(dash.data.kpis.totalOrders > 0);

  const createdProd = await api('/admin/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      name: 'API Test Product Temp',
      sku: `NT-TEST-${Date.now()}`,
      brand: 'ASUS',
      categoryId: cats.data.categories[1].id,
      price: 30000,
      discountPrice: 28000,
      stock: 5,
      shortSpecs: ['Test Spec 1'],
      specifications: { Test: { Key: 'Value' } },
      description: 'Test product description',
      images: ['/images/prod-ultrabook.jpg'],
    }),
  });
  assert.equal(createdProd.status, 201);
  const tempId = createdProd.data.product.id;

  const stockPatch = await api(`/admin/products/${tempId}/stock`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ stock: 12 }),
  });
  assert.equal(stockPatch.status, 200);
  assert.equal(stockPatch.data.stock, 12);

  const deleted = await api(`/admin/products/${tempId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(deleted.status, 200);

  console.log('ALL API INTEGRATION TESTS PASSED!');
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
