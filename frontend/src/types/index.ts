export type AvailabilityStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'pre_order';
export type PaymentMethod = 'cod' | 'bkash_sandbox' | 'nagad_sandbox';
export type DeliveryMethod =
  | 'dhaka_express'
  | 'suburban_courier'
  | 'nationwide_courier'
  | 'store_pickup';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  division: string;
  district: string;
  area: string;
  address: string;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  parentSlug: string | null;
  description: string;
  imageUrl: string;
  iconName: string;
  displayOrder: number;
  subcategories: string[];
  productCount: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  price: number;
  discountPrice: number | null;
  effectivePrice: number;
  discountPercent: number;
  stock: number;
  availabilityStatus: AvailabilityStatus;
  ratingAvg: number;
  reviewCount: number;
  soldCount: number;
  shortSpecs: string[];
  specifications?: Record<string, Record<string, string>>;
  description?: string;
  images: string[];
  warranty: string;
  emiMonths: number;
  isFeatured: boolean;
  isLatest: boolean;
  isBestseller: boolean;
  isSpecialOffer: boolean;
  isRecommended: boolean;
  createdAt: string;
}

export interface Review {
  id: number;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface CartItem {
  id?: number;
  productId: number;
  quantity: number;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  price: number;
  discountPrice: number | null;
  unitPrice: number;
  lineTotal: number;
  stock: number;
  availabilityStatus: AvailabilityStatus;
  image: string;
  categoryName: string;
  categorySlug: string;
}

export interface WishlistItem {
  id?: number;
  productId: number;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  availabilityStatus: AvailabilityStatus;
  ratingAvg: number;
  reviewCount: number;
  images: string[];
  shortSpecs: string[];
  categoryName: string;
  categorySlug: string;
}

export interface OrderItem {
  id: number;
  productId: number | null;
  productName: string;
  productSlug: string;
  productImage: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderStatusEvent {
  status: string;
  note: string;
  createdAt: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  division: string;
  district: string;
  area: string;
  address: string;
  deliveryMethod: DeliveryMethod;
  deliveryFee: number;
  subtotal: number;
  discountAmount: number;
  total: number;
  couponCode: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  paymentSandboxRef: string | null;
  orderStatus: OrderStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  statusHistory: OrderStatusEvent[];
}

export interface PaginatedProductsResponse {
  products: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  facets: {
    brands: Array<{ name: string; count: number }>;
    minPrice: number;
    maxPrice: number;
  };
}
