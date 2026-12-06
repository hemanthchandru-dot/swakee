export interface SiteSettings {
  id: number;
  key: string;
  whatsappNumber: string;
  announcementText: string;
  heroHeadline: string;
  heroSubheading: string;
  heroImageUrl: string;
  instagramHandle: string;
  supportEmail: string;
  freeDeliveryThresholdInr: number;
  standardDeliveryFeeInr: number;
  gaMeasurementId: string;
  gstin: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductReview {
  id: number;
  productId: number;
  userUid?: string;
  authorName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  productName?: string;
  productSlug?: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  brand: string;
  categorySlug: string;
  colour: string;
  lensType: string;
  lensMaterial: string;
  waterContent: string;
  baseCurve: string;
  diameter: string;
  replacementSchedule: string;
  availablePowers: string[];
  supportsPower: boolean;
  priceInr: number;
  originalPriceInr: number;
  discountPercent: number;
  stockQty: number;
  inStock: boolean;
  isBestSeller: boolean;
  isDemo: boolean;
  batchTraceabilityCode: string;
  gstRatePercent: number;
  hsnCode: string;
  images: string[];
  description: string;
  usageInstructions: string;
  safetyInformation: string;
  ratingAverage: number | null;
  reviewCount: number;
  reviews?: ProductReview[];
}

export interface CartItem {
  key: string; // `${productId}:${rightEyePower}:${leftEyePower}`
  productId: number;
  slug: string;
  name: string;
  colour: string;
  lensType: string;
  replacementSchedule: string;
  rightEyePower: string;
  leftEyePower: string;
  quantity: number;
  unitPriceInr: number;
  originalPriceInr: number;
  image: string;
  inStock: boolean;
  stockQty: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  role: 'admin' | 'customer';
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  userUid: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    line1: string;
    line2?: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  items: Array<{
    productId: number;
    slug: string;
    name: string;
    colour: string;
    lensType: string;
    replacementSchedule: string;
    rightEyePower: string;
    leftEyePower: string;
    quantity: number;
    unitPriceInr: number;
    originalPriceInr: number;
    image: string;
  }>;
  prescriptionMeta: {
    requiresPower: boolean;
    hasValidPrescription: boolean;
    optometristName?: string;
    prescriptionDate?: string;
    rightEyePower: string;
    leftEyePower: string;
    safetyAcknowledged: boolean;
    notes?: string;
  };
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotalInr: number;
  discountInr: number;
  deliveryChargeInr: number;
  gstInr: number;
  totalInr: number;
  trackingNote: string | null;
  createdAt: string;
}

export interface EnquiryRecord {
  id: number;
  source: string;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  productId: number | null;
  productName: string | null;
  colour: string | null;
  power: string | null;
  quantity: number | null;
  estimatedPriceInr: number | null;
  message: string;
  status: string;
  createdAt: string;
}

export interface AdminStats {
  totalProducts: number;
  lowStockCount: number;
  totalOrders: number;
  totalRevenueInr: number;
  pendingOrders: number;
  totalEnquiries: number;
  whatsappEnquiries: number;
  newEnquiries: number;
  totalSubscribers: number;
}
