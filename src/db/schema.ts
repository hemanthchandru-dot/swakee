import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export interface ShippingAddress {
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface OrderItemRecord {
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
}

export interface PrescriptionMeta {
  requiresPower: boolean;
  hasValidPrescription: boolean;
  optometristName?: string;
  prescriptionDate?: string;
  rightEyePower: string;
  leftEyePower: string;
  safetyAcknowledged: boolean;
  notes?: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  phone: text('phone'),
  role: text('role').notNull().default('customer'), // 'admin' | 'customer'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  brand: text('brand').notNull().default('SWAKEE'),
  categorySlug: text('category_slug').notNull(),
  colour: text('colour').notNull(),
  lensType: text('lens_type').notNull(), // 'Natural Colour' | 'Premium Colour' | 'Transparent Power'
  lensMaterial: text('lens_material').notNull(),
  waterContent: text('water_content').notNull(),
  baseCurve: text('base_curve').notNull(),
  diameter: text('diameter').notNull(),
  replacementSchedule: text('replacement_schedule').notNull(), // 'Daily' | 'Monthly' | 'Quarterly' | '6-Month'
  availablePowers: jsonb('available_powers').$type<string[]>().notNull(),
  supportsPower: boolean('supports_power').notNull().default(true),
  priceInr: integer('price_inr').notNull(),
  originalPriceInr: integer('original_price_inr').notNull(),
  discountPercent: integer('discount_percent').notNull().default(0),
  stockQty: integer('stock_qty').notNull().default(25),
  inStock: boolean('in_stock').notNull().default(true),
  isBestSeller: boolean('is_best_seller').notNull().default(false),
  isDemo: boolean('is_demo').notNull().default(true),
  batchTraceabilityCode: text('batch_traceability_code').notNull().default('SWK-DEMO-2026'),
  gstRatePercent: integer('gst_rate_percent').notNull().default(12),
  hsnCode: text('hsn_code').notNull().default('90013000'),
  images: jsonb('images').$type<string[]>().notNull(),
  description: text('description').notNull(),
  usageInstructions: text('usage_instructions').notNull(),
  safetyInformation: text('safety_information').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  productId: integer('product_id')
    .references(() => products.id, { onDelete: 'cascade' })
    .notNull(),
  userUid: text('user_uid').notNull(),
  authorName: text('author_name').notNull(),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  verifiedPurchase: boolean('verified_purchase').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  userUid: text('user_uid'),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone').notNull(),
  shippingAddress: jsonb('shipping_address').$type<ShippingAddress>().notNull(),
  items: jsonb('items').$type<OrderItemRecord[]>().notNull(),
  prescriptionMeta: jsonb('prescription_meta').$type<PrescriptionMeta>().notNull(),
  paymentMethod: text('payment_method').notNull(), // 'UPI' | 'CARD' | 'NETBANKING' | 'COD' | 'WHATSAPP_ENQUIRY'
  paymentStatus: text('payment_status').notNull().default('pending'),
  orderStatus: text('order_status').notNull().default('placed'),
  subtotalInr: integer('subtotal_inr').notNull(),
  discountInr: integer('discount_inr').notNull().default(0),
  deliveryChargeInr: integer('delivery_charge_inr').notNull().default(0),
  gstInr: integer('gst_inr').notNull().default(0),
  totalInr: integer('total_inr').notNull(),
  trackingNote: text('tracking_note').default('Order received. Awaiting optical verification.'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const enquiries = pgTable('enquiries', {
  id: serial('id').primaryKey(),
  source: text('source').notNull(), // 'whatsapp_product' | 'whatsapp_cart' | 'whatsapp_floating' | 'contact_form'
  customerName: text('customer_name'),
  customerEmail: text('customer_email'),
  customerPhone: text('customer_phone'),
  productId: integer('product_id'),
  productName: text('product_name'),
  colour: text('colour'),
  power: text('power'),
  quantity: integer('quantity'),
  estimatedPriceInr: integer('estimated_price_inr'),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'), // 'new' | 'contacted' | 'resolved'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const wishlists = pgTable(
  'wishlists',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid').notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('wishlists_user_product_idx').on(table.userUid, table.productId)],
);

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  whatsappNumber: text('whatsapp_number').notNull().default(''),
  announcementText: text('announcement_text')
    .notNull()
    .default('Complimentary shipping across India on orders above ₹999 · Optical guidance available on WhatsApp'),
  heroHeadline: text('hero_headline').notNull().default('A New Look. A New You.'),
  heroSubheading: text('hero_subheading')
    .notNull()
    .default('Discover beautiful contact lenses designed to complement your style.'),
  heroImageUrl: text('hero_image_url')
    .notNull()
    .default('/src/assets/images/swakee_hero_campaign_1796552660967.jpg'),
  instagramHandle: text('instagram_handle').notNull().default('@swakee.lenses'),
  supportEmail: text('support_email').notNull().default('care@swakee.in'),
  freeDeliveryThresholdInr: integer('free_delivery_threshold_inr').notNull().default(999),
  standardDeliveryFeeInr: integer('standard_delivery_fee_inr').notNull().default(99),
  gaMeasurementId: text('ga_measurement_id').notNull().default(''),
  gstin: text('gstin').notNull().default('To be updated by store admin'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const mediaAssets = pgTable('media_assets', {
  id: serial('id').primaryKey(),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  dataBase64: text('data_base64').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
