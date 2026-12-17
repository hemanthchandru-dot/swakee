import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import {
  createCategory,
  createEnquiry,
  createOrder,
  createProduct,
  createReview,
  deleteCategory,
  deleteProduct,
  getAdminStats,
  getMediaAsset,
  getProductBySlug,
  getSiteSettings,
  getUserWishlist,
  listAllOrders,
  listCategories,
  listEnquiries,
  listProducts,
  listRecentReviews,
  listUserOrders,
  saveMediaAsset,
  subscribeNewsletter,
  toggleWishlistItem,
  trackOrder,
  updateEnquiryStatus,
  updateOrderStatus,
  updateProduct,
  updateSiteSettings,
} from './src/db/queries.ts';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import type { OrderItemRecord } from './src/db/schema.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '5mb' }));

// Lightweight in-memory rate limiter for public write endpoints (spam protection)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(req: Request, key: string, maxRequests = 20, windowMs = 60_000): boolean {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const bucketKey = `${key}:${ip}`;
  const now = Date.now();
  const entry = rateBuckets.get(bucketKey);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/aistudio/') ||
    trimmed.startsWith('/assets/alcon/') ||
    trimmed.startsWith('/api/media/')
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

// ============================================================================
// PUBLIC STOREFRONT API
// ============================================================================

app.get('/api/bootstrap', async (_req: Request, res: Response) => {
  try {
    const [settings, categoryList, bestSellers, recentReviews] = await Promise.all([
      getSiteSettings(),
      listCategories(false),
      listProducts({ bestSeller: true }),
      listRecentReviews(6),
    ]);
    res.json({
      settings,
      categories: categoryList,
      bestSellers: bestSellers.slice(0, 6),
      recentReviews,
    });
  } catch (error: any) {
    console.error('GET /api/bootstrap error:', error);
    res.status(500).json({ error: error.message || 'Failed to load storefront data.' });
  }
});

app.get('/api/settings', async (_req: Request, res: Response) => {
  try {
    const settings = await getSiteSettings();
    res.json(settings);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load settings.' });
  }
});

app.get('/api/categories', async (_req: Request, res: Response) => {
  try {
    const data = await listCategories(false);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load categories.' });
  }
});

app.get('/api/products', async (req: Request, res: Response) => {
  try {
    const {
      colour,
      category,
      brand,
      lensType,
      duration,
      power,
      minPrice,
      maxPrice,
      bestSeller,
      search,
      sort,
    } = req.query;

    const data = await listProducts({
      colour: typeof colour === 'string' && colour ? colour : undefined,
      category: typeof category === 'string' && category ? category : undefined,
      brand: typeof brand === 'string' && brand ? brand : undefined,
      lensType: typeof lensType === 'string' && lensType ? lensType : undefined,
      duration: typeof duration === 'string' && duration ? duration : undefined,
      power: typeof power === 'string' && power ? power : undefined,
      minPrice: typeof minPrice === 'string' && minPrice ? Number(minPrice) : undefined,
      maxPrice: typeof maxPrice === 'string' && maxPrice ? Number(maxPrice) : undefined,
      bestSeller: bestSeller === 'true',
      search: typeof search === 'string' && search ? search : undefined,
      sort: typeof sort === 'string' && sort ? sort : undefined,
    });
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load products.' });
  }
});

app.get('/api/products/:slug', async (req: Request, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim();
    if (!slug) return res.status(400).json({ error: 'Product slug is required.' });
    const product = await getProductBySlug(slug);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.json(product);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load product.' });
  }
});

app.get('/api/media/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid media ID.' });
    }
    const asset = await getMediaAsset(id);
    if (!asset) return res.status(404).json({ error: 'Image not found.' });

    const buffer = Buffer.from(asset.dataBase64, 'base64');
    res.setHeader('Content-Type', asset.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(buffer);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load media.' });
  }
});

// ============================================================================
// AUTHENTICATED CUSTOMER API
// ============================================================================

app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res: Response) => {
  res.json({
    uid: req.dbUser?.uid,
    email: req.dbUser?.email,
    displayName: req.dbUser?.displayName || req.user?.name || null,
    role: req.dbUser?.role || 'customer',
  });
});

app.get('/api/wishlist', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const items = await getUserWishlist(req.user!.uid);
    res.json(items);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load wishlist.' });
  }
});

app.post('/api/wishlist/toggle', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = z.object({ productId: z.number().int().positive() }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Valid productId is required.' });
    const result = await toggleWishlistItem(req.user!.uid, parsed.data.productId);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update wishlist.' });
  }
});

app.post('/api/products/:id/reviews', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }
    const schema = z.object({
      rating: z.number().int().min(1).max(5),
      comment: z.string().trim().min(10, 'Review must be at least 10 characters.').max(800),
      authorName: z.string().trim().min(2).max(80).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid review.' });
    }

    const authorName =
      parsed.data.authorName ||
      req.dbUser?.displayName ||
      req.user?.name ||
      req.user?.email?.split('@')[0] ||
      'Verified Customer';

    const review = await createReview({
      productId,
      userUid: req.user!.uid,
      authorName,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });
    res.status(201).json(review);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to submit review.' });
  }
});

app.get('/api/orders/my', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userOrders = await listUserOrders(req.user!.uid);
    res.json(userOrders);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch your orders.' });
  }
});

// ============================================================================
// PUBLIC CHECKOUT, TRACKING, ENQUIRIES & NEWSLETTER
// ============================================================================

const orderInputSchema = z.object({
  website: z.string().max(0).optional(), // Honeypot spam trap
  customerName: z.string().trim().min(2, 'Full name is required').max(120),
  customerEmail: z.string().trim().email('Valid email address is required'),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  shippingAddress: z.object({
    line1: z.string().trim().min(4, 'Address line 1 is required').max(200),
    line2: z.string().trim().max(200).optional().default(''),
    landmark: z.string().trim().max(120).optional().default(''),
    city: z.string().trim().min(2, 'City is required').max(80),
    state: z.string().trim().min(2, 'State is required').max(80),
    pincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, 'Enter a valid 6-digit Indian PIN code'),
    country: z.string().trim().default('India'),
  }),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        rightEyePower: z.string().trim().min(1).max(80),
        leftEyePower: z.string().trim().min(1).max(80),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1, 'Your shopping bag is empty'),
  prescriptionMeta: z.object({
    requiresPower: z.boolean(),
    hasValidPrescription: z.boolean(),
    optometristName: z.string().trim().max(120).optional().default(''),
    prescriptionDate: z.string().trim().max(40).optional().default(''),
    rightEyePower: z.string().trim().max(80),
    leftEyePower: z.string().trim().max(80),
    safetyAcknowledged: z.boolean().refine((v) => v === true, {
      message: 'Please acknowledge the contact lens safety and prescription guidance.',
    }),
    notes: z.string().trim().max(400).optional().default(''),
  }),
  paymentMethod: z.enum(['UPI', 'CARD', 'NETBANKING', 'COD', 'WHATSAPP_ENQUIRY']),
  promoCode: z.string().trim().max(32).optional().default(''),
});

app.post('/api/orders', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!checkRateLimit(req, 'orders', 10, 60_000)) {
      return res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
    }
    const parsed = orderInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid order data.' });
    }

    const input = parsed.data;
    const [catalog, settings] = await Promise.all([listProducts({}), getSiteSettings()]);
    const productMap = new Map(catalog.map((p) => [p.id, p]));

    const verifiedItems: OrderItemRecord[] = [];
    let subtotalInr = 0;
    let mrpTotalInr = 0;

    for (const reqItem of input.items) {
      const dbProd = productMap.get(reqItem.productId);
      if (!dbProd) {
        return res.status(400).json({ error: `Product ID ${reqItem.productId} no longer exists.` });
      }
      if (!dbProd.inStock || dbProd.stockQty < reqItem.quantity) {
        return res.status(400).json({
          error: `${dbProd.name} has only ${dbProd.stockQty} units available right now.`,
        });
      }

      subtotalInr += dbProd.priceInr * reqItem.quantity;
      mrpTotalInr += dbProd.originalPriceInr * reqItem.quantity;
      verifiedItems.push({
        productId: dbProd.id,
        slug: dbProd.slug,
        name: dbProd.name,
        colour: dbProd.colour,
        lensType: dbProd.lensType,
        replacementSchedule: dbProd.replacementSchedule,
        rightEyePower: reqItem.rightEyePower,
        leftEyePower: reqItem.leftEyePower,
        quantity: reqItem.quantity,
        unitPriceInr: dbProd.priceInr,
        originalPriceInr: dbProd.originalPriceInr,
        image: dbProd.images[0] || '/src/assets/images/swakee_packaging_still_1796552664302.jpg',
      });
    }

    const normalizedPromo = input.promoCode.trim().toUpperCase();
    const promoDiscountInr = normalizedPromo === 'SWAKEE10' ? Math.round(subtotalInr * 0.1) : 0;
    const discountedSubtotalInr = Math.max(0, subtotalInr - promoDiscountInr);
    const discountInr = Math.max(0, mrpTotalInr - subtotalInr) + promoDiscountInr;
    const freeThreshold = settings?.freeDeliveryThresholdInr ?? 2000;
    const standardFee = settings?.standardDeliveryFeeInr ?? 99;
    const deliveryChargeInr = discountedSubtotalInr >= freeThreshold ? 0 : standardFee;
    // Indian retail prices are GST-inclusive; compute embedded 12% GST component for GST-ready invoice breakdown
    const gstInr = Math.round((discountedSubtotalInr * 12) / 112);
    const totalInr = discountedSubtotalInr + deliveryChargeInr;

    const created = await createOrder({
      userUid: req.user?.uid || null,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      shippingAddress: input.shippingAddress,
      items: verifiedItems,
      prescriptionMeta: input.prescriptionMeta,
      paymentMethod: input.paymentMethod,
      subtotalInr,
      discountInr,
      deliveryChargeInr,
      gstInr,
      totalInr,
    });

    res.status(201).json(created);
  } catch (error: any) {
    console.error('POST /api/orders error:', error);
    res.status(500).json({ error: error.message || 'Unable to place order.' });
  }
});

app.post('/api/orders/track', async (req: Request, res: Response) => {
  try {
    if (!checkRateLimit(req, 'track', 20, 60_000)) {
      return res.status(429).json({ error: 'Too many tracking lookups. Please try again shortly.' });
    }
    const parsed = z
      .object({
        orderNumber: z.string().trim().min(4),
        contact: z.string().trim().min(5),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Enter both your Order Number and Email or Phone.' });
    }
    const order = await trackOrder(parsed.data.orderNumber, parsed.data.contact);
    if (!order) {
      return res.status(404).json({
        error: 'No matching order found. Please verify your Order Number and registered phone/email.',
      });
    }
    res.json(order);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Unable to track order.' });
  }
});

app.post('/api/enquiries', async (req: Request, res: Response) => {
  try {
    if (!checkRateLimit(req, 'enquiries', 25, 60_000)) {
      return res.status(429).json({ error: 'Too many enquiries submitted. Please try again shortly.' });
    }
    const parsed = z
      .object({
        website: z.string().max(0).optional(), // Honeypot
        source: z.enum(['whatsapp_product', 'whatsapp_cart', 'whatsapp_floating', 'contact_form']),
        customerName: z.string().trim().max(120).optional(),
        customerEmail: z.string().trim().email().optional().or(z.literal('')),
        customerPhone: z.string().trim().max(20).optional(),
        productId: z.number().int().positive().optional(),
        productName: z.string().trim().max(160).optional(),
        colour: z.string().trim().max(60).optional(),
        power: z.string().trim().max(100).optional(),
        quantity: z.number().int().min(1).max(100).optional(),
        estimatedPriceInr: z.number().int().min(0).optional(),
        message: z.string().trim().min(4).max(2000),
      })
      .safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid enquiry.' });
    }

    const { website: _hp, ...payload } = parsed.data;
    const saved = await createEnquiry({
      ...payload,
      customerEmail: payload.customerEmail || null,
    });
    res.status(201).json(saved);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Unable to record enquiry.' });
  }
});

app.post('/api/newsletter', async (req: Request, res: Response) => {
  try {
    if (!checkRateLimit(req, 'newsletter', 10, 60_000)) {
      return res.status(429).json({ error: 'Too many attempts. Please try again later.' });
    }
    const parsed = z
      .object({
        website: z.string().max(0).optional(),
        email: z.string().trim().email('Please enter a valid email address.'),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid email.' });
    }
    const result = await subscribeNewsletter(parsed.data.email);
    res.status(201).json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Unable to subscribe.' });
  }
});

// ============================================================================
// ADMIN DASHBOARD API (Role-Based Access Control)
// ============================================================================

app.get('/api/admin/stats', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const stats = await getAdminStats();
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load stats.' });
  }
});

app.get('/api/admin/products', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const data = await listProducts({});
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load products.' });
  }
});

const productAdminSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  name: z.string().trim().min(2).max(160),
  brand: z.string().trim().min(1).max(80).default('SWAKEE'),
  categorySlug: z.string().trim().min(2).max(80),
  colour: z.string().trim().min(2).max(40),
  lensType: z.string().trim().min(2).max(60),
  lensMaterial: z.string().trim().min(2).max(120),
  waterContent: z.string().trim().min(1).max(30),
  baseCurve: z.string().trim().min(1).max(30),
  diameter: z.string().trim().min(1).max(30),
  replacementSchedule: z.string().trim().min(2).max(40),
  availablePowers: z.array(z.string().trim().min(1)).min(1),
  supportsPower: z.boolean().default(true),
  priceInr: z.number().int().min(1),
  originalPriceInr: z.number().int().min(1),
  discountPercent: z.number().int().min(0).max(95).optional(),
  stockQty: z.number().int().min(0),
  inStock: z.boolean(),
  isBestSeller: z.boolean().default(false),
  isDemo: z.boolean().default(false),
  batchTraceabilityCode: z.string().trim().max(80).default('SWK-BATCH-2026'),
  gstRatePercent: z.number().int().min(0).max(28).default(12),
  hsnCode: z.string().trim().max(20).default('90013000'),
  images: z
    .array(z.string().trim().refine(isSafeImageUrl, 'Invalid image URL'))
    .min(1, 'At least one product image is required'),
  description: z.string().trim().min(10).max(2000),
  usageInstructions: z.string().trim().min(10).max(2000),
  safetyInformation: z.string().trim().min(10).max(2000),
});

app.post('/api/admin/products', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = productAdminSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product payload.' });
    }
    const d = parsed.data;
    const computedDiscount =
      d.originalPriceInr > d.priceInr
        ? Math.round(((d.originalPriceInr - d.priceInr) / d.originalPriceInr) * 100)
        : 0;
    const created = await createProduct({
      ...d,
      discountPercent: d.discountPercent ?? computedDiscount,
    });
    res.status(201).json(created);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to create product.' });
  }
});

app.put('/api/admin/products/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }
    const parsed = productAdminSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product update.' });
    }
    const d = parsed.data;
    let discountPercent = d.discountPercent;
    if (
      discountPercent === undefined &&
      typeof d.priceInr === 'number' &&
      typeof d.originalPriceInr === 'number'
    ) {
      discountPercent =
        d.originalPriceInr > d.priceInr
          ? Math.round(((d.originalPriceInr - d.priceInr) / d.originalPriceInr) * 100)
          : 0;
    }
    const updated = await updateProduct(id, { ...d, ...(discountPercent !== undefined ? { discountPercent } : {}) });
    if (!updated) return res.status(404).json({ error: 'Product not found.' });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }
    await deleteProduct(id);
    res.json({ deleted: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to delete product.' });
  }
});

app.get('/api/admin/categories', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const data = await listCategories(true);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load categories.' });
  }
});

app.post('/api/admin/categories', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = z
      .object({
        name: z.string().trim().min(2).max(80),
        slug: z
          .string()
          .trim()
          .min(2)
          .max(80)
          .regex(/^[a-z0-9-]+$/),
        description: z.string().trim().max(300).default(''),
        sortOrder: z.number().int().min(0).max(999).default(10),
        isActive: z.boolean().default(true),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category.' });
    }
    const created = await createCategory(parsed.data);
    res.status(201).json(created);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to create category.' });
  }
});

app.delete('/api/admin/categories/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid ID.' });
    await deleteCategory(id);
    res.json({ deleted: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to delete category.' });
  }
});

app.get('/api/admin/orders', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const data = await listAllOrders();
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load orders.' });
  }
});

app.patch('/api/admin/orders/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid order ID.' });
    const parsed = z
      .object({
        orderStatus: z
          .enum(['placed', 'prescription_verified', 'packed', 'shipped', 'delivered', 'cancelled'])
          .optional(),
        paymentStatus: z
          .enum(['pending', 'awaiting_verification', 'paid', 'cod_confirmed'])
          .optional(),
        trackingNote: z.string().trim().max(400).optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid status update.' });
    }
    const updated = await updateOrderStatus(id, parsed.data);
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update order.' });
  }
});

app.get('/api/admin/enquiries', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const data = await listEnquiries();
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load enquiries.' });
  }
});

app.patch('/api/admin/enquiries/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid ID.' });
    const parsed = z.object({ status: z.enum(['new', 'contacted', 'resolved']) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid status.' });
    const updated = await updateEnquiryStatus(id, parsed.data.status);
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update enquiry.' });
  }
});

app.put('/api/admin/settings', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = z
      .object({
        whatsappNumber: z
          .string()
          .trim()
          .regex(/^(\d{10,15})?$/, 'Enter digits only with country code (e.g. 9198XXXXXXXX) or leave empty'),
        announcementText: z.string().trim().min(4).max(240),
        heroHeadline: z.string().trim().min(3).max(120),
        heroSubheading: z.string().trim().min(6).max(260),
        heroImageUrl: z.string().trim().refine(isSafeImageUrl, 'Invalid hero image URL'),
        instagramHandle: z.string().trim().min(2).max(60),
        supportEmail: z.string().trim().email(),
        freeDeliveryThresholdInr: z.number().int().min(0).max(50000),
        standardDeliveryFeeInr: z.number().int().min(0).max(2000),
        gaMeasurementId: z.string().trim().max(40).default(''),
        gstin: z.string().trim().max(40).default(''),
      })
      .safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings.' });
    }
    const updated = await updateSiteSettings(parsed.data);
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to save settings.' });
  }
});

app.post('/api/admin/media', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = z
      .object({
        filename: z.string().trim().min(1).max(120),
        mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
        dataBase64: z.string().min(20),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are supported.' });
    }
    // Strip optional data URL prefix if client sent it
    const rawBase64 = parsed.data.dataBase64.replace(/^data:image\/[a-z]+;base64,/, '');
    const byteLength = Math.floor((rawBase64.length * 3) / 4);
    if (byteLength > 3 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image must be 3 MB or smaller.' });
    }

    const saved = await saveMediaAsset(parsed.data.filename, parsed.data.mimeType, rawBase64);
    res.status(201).json({ id: saved.id, url: `/api/media/${saved.id}`, filename: saved.filename });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Image upload failed.' });
  }
});

// ============================================================================
// VITE DEV MIDDLEWARE / PRODUCTION STATIC SERVING
// ============================================================================

async function startServer() {
  const PORT = 3000;
  const isProduction = process.env.NODE_ENV === 'production';
  const httpServer = http.createServer(app);

  if (!isProduction) {
    if (process.env.DISABLE_HMR === 'true') {
      app.get('/@vite/client', (_req, res) => {
        res.type('application/javascript');
        res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) {
  return url;
}
export class ErrorOverlay extends HTMLElement {}
`);
      });
    }
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use('/src/assets', express.static(path.resolve(__dirname, 'src/assets')));
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`SWAKEE storefront server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
