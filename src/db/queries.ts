import { and, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  categories,
  enquiries,
  mediaAssets,
  newsletterSubscribers,
  orders,
  products,
  reviews,
  siteSettings,
  users,
  wishlists,
  type OrderItemRecord,
  type PrescriptionMeta,
  type ShippingAddress,
} from './schema.ts';
import { ensureSeeded } from './seed.ts';

const OWNER_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'Hemanthchandru@gmail.com').toLowerCase();

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName: string | null,
) {
  try {
    const normalizedEmail = email.toLowerCase();
    const isOwner = normalizedEmail === OWNER_ADMIN_EMAIL;

    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const current = existing[0];
      if (isOwner && current.role !== 'admin') {
        const [updated] = await db
          .update(users)
          .set({ role: 'admin', email: normalizedEmail, displayName: displayName || current.displayName })
          .where(eq(users.uid, uid))
          .returning();
        return updated;
      }
      return current;
    }

    const [created] = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        displayName,
        role: isOwner ? 'admin' : 'customer',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          displayName,
        },
      })
      .returning();

    return created;
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Unable to synchronize user account.', { cause: error });
  }
}

export async function getSiteSettings() {
  try {
    await ensureSeeded();
    const [settings] = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, 'main'))
      .limit(1);
    return settings;
  } catch (error) {
    console.error('Database query failed in getSiteSettings:', error);
    throw new Error('Unable to load store configuration.', { cause: error });
  }
}

export async function updateSiteSettings(patch: Partial<typeof siteSettings.$inferInsert>) {
  try {
    await ensureSeeded();
    const [updated] = await db
      .update(siteSettings)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(siteSettings.key, 'main'))
      .returning();
    return updated;
  } catch (error) {
    console.error('Database query failed in updateSiteSettings:', error);
    throw new Error('Unable to save store settings.', { cause: error });
  }
}

export async function listCategories(includeInactive = false) {
  try {
    await ensureSeeded();
    if (includeInactive) {
      return await db.select().from(categories).orderBy(categories.sortOrder, categories.name);
    }
    return await db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(categories.sortOrder, categories.name);
  } catch (error) {
    console.error('Database query failed in listCategories:', error);
    throw new Error('Unable to load product categories.', { cause: error });
  }
}

export async function createCategory(data: {
  name: string;
  slug: string;
  description: string;
  sortOrder?: number;
  isActive?: boolean;
}) {
  try {
    const [created] = await db
      .insert(categories)
      .values({
        name: data.name,
        slug: data.slug,
        description: data.description,
        sortOrder: data.sortOrder ?? 10,
        isActive: data.isActive ?? true,
      })
      .returning();
    return created;
  } catch (error) {
    console.error('Database query failed in createCategory:', error);
    throw new Error('Unable to create category. Slug may already exist.', { cause: error });
  }
}

export async function deleteCategory(id: number) {
  try {
    await db.delete(categories).where(eq(categories.id, id));
  } catch (error) {
    console.error('Database query failed in deleteCategory:', error);
    throw new Error('Unable to delete category.', { cause: error });
  }
}

export interface ProductFilterParams {
  colour?: string;
  category?: string;
  brand?: string;
  lensType?: string;
  duration?: string;
  power?: string;
  minPrice?: number;
  maxPrice?: number;
  bestSeller?: boolean;
  search?: string;
  sort?: string;
}

export async function listProducts(filters: ProductFilterParams = {}) {
  try {
    await ensureSeeded();
    const allProducts = await db.select().from(products).orderBy(desc(products.isBestSeller), desc(products.id));

    const reviewAggs = await db
      .select({
        productId: reviews.productId,
        avgRating: sql<number>`ROUND(AVG(${reviews.rating})::numeric, 1)::float`,
        reviewCount: sql<number>`COUNT(*)::int`,
      })
      .from(reviews)
      .groupBy(reviews.productId);

    const reviewMap = new Map(
      reviewAggs.map((r) => [r.productId, { avgRating: r.avgRating, reviewCount: r.reviewCount }]),
    );

    let filtered = allProducts.map((p) => {
      const stats = reviewMap.get(p.id);
      return {
        ...p,
        ratingAverage: stats ? stats.avgRating : null,
        reviewCount: stats ? stats.reviewCount : 0,
      };
    });

    if (filters.colour) {
      const target = filters.colour.toLowerCase();
      const altTarget = target === 'grey' ? 'gray' : target === 'gray' ? 'grey' : target;
      filtered = filtered.filter((p) => {
        const col = p.colour.toLowerCase();
        const desc = p.description.toLowerCase();
        return (
          col.includes(target) ||
          col.includes(altTarget) ||
          desc.includes(target) ||
          desc.includes(altTarget)
        );
      });
    }
    if (filters.category) {
      const target = filters.category.toLowerCase();
      filtered = filtered.filter((p) => {
        if (target === 'daily-wear-lenses') {
          return p.categorySlug === target || p.replacementSchedule.toLowerCase() === 'daily';
        }
        if (target === 'monthly-wear-lenses') {
          return p.categorySlug === target || p.replacementSchedule.toLowerCase() === 'monthly';
        }
        if (target === 'coloured-lenses') {
          const lt = p.lensType.toLowerCase();
          return (
            p.lensType === 'Natural Colour' ||
            p.lensType === 'Premium Colour' ||
            lt.includes('colour') ||
            lt.includes('color')
          );
        }
        if (target === 'toric-astigmatism-lenses') {
          return p.categorySlug.toLowerCase() === target || p.lensType.toLowerCase().includes('toric');
        }
        if (target === 'lens-care-solutions') {
          return p.categorySlug.toLowerCase() === target || p.lensType.toLowerCase().includes('solution');
        }
        if (target === 'power-lenses') {
          return p.supportsPower;
        }
        return p.categorySlug.toLowerCase() === target;
      });
    }
    if (filters.brand) {
      const target = filters.brand.toLowerCase();
      filtered = filtered.filter((p) => p.brand.toLowerCase() === target);
    }
    if (filters.lensType) {
      const target = filters.lensType.toLowerCase();
      filtered = filtered.filter((p) => p.lensType.toLowerCase() === target);
    }
    if (filters.duration) {
      const target = filters.duration.toLowerCase();
      filtered = filtered.filter((p) => p.replacementSchedule.toLowerCase() === target);
    }
    if (filters.power) {
      const target = filters.power.toLowerCase();
      filtered = filtered.filter((p) =>
        p.availablePowers.some((pw) => pw.toLowerCase().includes(target)),
      );
    }
    if (typeof filters.minPrice === 'number' && !Number.isNaN(filters.minPrice)) {
      filtered = filtered.filter((p) => p.priceInr >= filters.minPrice!);
    }
    if (typeof filters.maxPrice === 'number' && !Number.isNaN(filters.maxPrice)) {
      filtered = filtered.filter((p) => p.priceInr <= filters.maxPrice!);
    }
    if (filters.bestSeller) {
      filtered = filtered.filter((p) => p.isBestSeller);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.colour.toLowerCase().includes(q) ||
          p.lensType.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q),
      );
    }

    if (filters.sort === 'price_asc') {
      filtered.sort((a, b) => a.priceInr - b.priceInr);
    } else if (filters.sort === 'price_desc') {
      filtered.sort((a, b) => b.priceInr - a.priceInr);
    } else if (filters.sort === 'newest') {
      filtered.sort((a, b) => b.id - a.id);
    }

    return filtered;
  } catch (error) {
    console.error('Database query failed in listProducts:', error);
    throw new Error('Unable to load product catalogue.', { cause: error });
  }
}

export async function getProductBySlug(slug: string) {
  try {
    await ensureSeeded();
    const [product] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
    if (!product) return null;

    const productReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.productId, product.id))
      .orderBy(desc(reviews.createdAt));

    const ratingAverage =
      productReviews.length > 0
        ? Number(
            (
              productReviews.reduce((acc, item) => acc + item.rating, 0) / productReviews.length
            ).toFixed(1),
          )
        : null;

    return {
      ...product,
      reviews: productReviews,
      ratingAverage,
      reviewCount: productReviews.length,
    };
  } catch (error) {
    console.error('Database query failed in getProductBySlug:', error);
    throw new Error('Unable to load product details.', { cause: error });
  }
}

export async function createProduct(data: typeof products.$inferInsert) {
  try {
    const [created] = await db.insert(products).values(data).returning();
    return created;
  } catch (error) {
    console.error('Database query failed in createProduct:', error);
    throw new Error('Unable to create product. Ensure slug is unique.', { cause: error });
  }
}

export async function updateProduct(id: number, patch: Partial<typeof products.$inferInsert>) {
  try {
    const [updated] = await db
      .update(products)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updated;
  } catch (error) {
    console.error('Database query failed in updateProduct:', error);
    throw new Error('Unable to update product.', { cause: error });
  }
}

export async function deleteProduct(id: number) {
  try {
    await db.delete(products).where(eq(products.id, id));
  } catch (error) {
    console.error('Database query failed in deleteProduct:', error);
    throw new Error('Unable to delete product.', { cause: error });
  }
}

export async function listRecentReviews(limit = 6) {
  try {
    await ensureSeeded();
    return await db
      .select({
        id: reviews.id,
        productId: reviews.productId,
        productName: products.name,
        productSlug: products.slug,
        authorName: reviews.authorName,
        rating: reviews.rating,
        comment: reviews.comment,
        verifiedPurchase: reviews.verifiedPurchase,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .innerJoin(products, eq(reviews.productId, products.id))
      .orderBy(desc(reviews.createdAt))
      .limit(limit);
  } catch (error) {
    console.error('Database query failed in listRecentReviews:', error);
    throw new Error('Unable to load customer reviews.', { cause: error });
  }
}

export async function createReview(data: {
  productId: number;
  userUid: string;
  authorName: string;
  rating: number;
  comment: string;
}) {
  try {
    const userOrders = await db
      .select({ items: orders.items })
      .from(orders)
      .where(eq(orders.userUid, data.userUid));

    const verifiedPurchase = userOrders.some((o) =>
      o.items.some((item) => item.productId === data.productId),
    );

    const [created] = await db
      .insert(reviews)
      .values({
        productId: data.productId,
        userUid: data.userUid,
        authorName: data.authorName,
        rating: data.rating,
        comment: data.comment,
        verifiedPurchase,
      })
      .returning();
    return created;
  } catch (error) {
    console.error('Database query failed in createReview:', error);
    throw new Error('Unable to publish review.', { cause: error });
  }
}

export async function createOrder(data: {
  userUid: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  items: OrderItemRecord[];
  prescriptionMeta: PrescriptionMeta;
  paymentMethod: string;
  subtotalInr: number;
  discountInr: number;
  deliveryChargeInr: number;
  gstInr: number;
  totalInr: number;
}) {
  try {
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `SWK-${new Date().getFullYear()}-${randomCode}-${Date.now().toString().slice(-3)}`;

    const paymentStatus =
      data.paymentMethod === 'COD'
        ? 'cod_confirmed'
        : data.paymentMethod === 'WHATSAPP_ENQUIRY'
          ? 'awaiting_verification'
          : 'awaiting_verification';

    const [created] = await db
      .insert(orders)
      .values({
        orderNumber,
        userUid: data.userUid,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        shippingAddress: data.shippingAddress,
        items: data.items,
        prescriptionMeta: data.prescriptionMeta,
        paymentMethod: data.paymentMethod,
        paymentStatus,
        orderStatus: 'placed',
        subtotalInr: data.subtotalInr,
        discountInr: data.discountInr,
        deliveryChargeInr: data.deliveryChargeInr,
        gstInr: data.gstInr,
        totalInr: data.totalInr,
        trackingNote:
          'Order recorded. Prescription details and stock allocation are queued for verification.',
      })
      .returning();

    // Decrement stock safely for each ordered product
    for (const item of data.items) {
      await db
        .update(products)
        .set({
          stockQty: sql`GREATEST(0, ${products.stockQty} - ${item.quantity})`,
          inStock: sql`CASE WHEN ${products.stockQty} - ${item.quantity} > 0 THEN true ELSE false END`,
          updatedAt: new Date(),
        })
        .where(eq(products.id, item.productId));
    }

    return created;
  } catch (error) {
    console.error('Database query failed in createOrder:', error);
    throw new Error('Unable to create order.', { cause: error });
  }
}

export async function trackOrder(orderNumber: string, phoneOrEmail: string) {
  try {
    const normalizedContact = phoneOrEmail.trim().toLowerCase();
    const [order] = await db
      .select()
      .from(orders)
      .where(
        and(
          ilike(orders.orderNumber, orderNumber.trim()),
          or(
            ilike(orders.customerEmail, normalizedContact),
            ilike(orders.customerPhone, `%${normalizedContact.replace(/\D/g, '')}%`),
          ),
        ),
      )
      .limit(1);
    return order || null;
  } catch (error) {
    console.error('Database query failed in trackOrder:', error);
    throw new Error('Unable to look up order.', { cause: error });
  }
}

export async function listUserOrders(userUid: string) {
  try {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.userUid, userUid))
      .orderBy(desc(orders.createdAt));
  } catch (error) {
    console.error('Database query failed in listUserOrders:', error);
    throw new Error('Unable to load your orders.', { cause: error });
  }
}

export async function listAllOrders() {
  try {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  } catch (error) {
    console.error('Database query failed in listAllOrders:', error);
    throw new Error('Unable to load orders.', { cause: error });
  }
}

export async function updateOrderStatus(
  id: number,
  patch: { orderStatus?: string; paymentStatus?: string; trackingNote?: string },
) {
  try {
    const [updated] = await db
      .update(orders)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updated;
  } catch (error) {
    console.error('Database query failed in updateOrderStatus:', error);
    throw new Error('Unable to update order status.', { cause: error });
  }
}

export async function createEnquiry(data: typeof enquiries.$inferInsert) {
  try {
    const [created] = await db.insert(enquiries).values(data).returning();
    return created;
  } catch (error) {
    console.error('Database query failed in createEnquiry:', error);
    throw new Error('Unable to log enquiry.', { cause: error });
  }
}

export async function listEnquiries() {
  try {
    return await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
  } catch (error) {
    console.error('Database query failed in listEnquiries:', error);
    throw new Error('Unable to load enquiries.', { cause: error });
  }
}

export async function updateEnquiryStatus(id: number, status: string) {
  try {
    const [updated] = await db
      .update(enquiries)
      .set({ status })
      .where(eq(enquiries.id, id))
      .returning();
    return updated;
  } catch (error) {
    console.error('Database query failed in updateEnquiryStatus:', error);
    throw new Error('Unable to update enquiry status.', { cause: error });
  }
}

export async function getUserWishlist(userUid: string) {
  try {
    const rows = await db
      .select({
        wishlistId: wishlists.id,
        product: products,
      })
      .from(wishlists)
      .innerJoin(products, eq(wishlists.productId, products.id))
      .where(eq(wishlists.userUid, userUid))
      .orderBy(desc(wishlists.createdAt));
    return rows.map((r) => r.product);
  } catch (error) {
    console.error('Database query failed in getUserWishlist:', error);
    throw new Error('Unable to load wishlist.', { cause: error });
  }
}

export async function toggleWishlistItem(userUid: string, productId: number) {
  try {
    const existing = await db
      .select()
      .from(wishlists)
      .where(and(eq(wishlists.userUid, userUid), eq(wishlists.productId, productId)))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(wishlists).where(eq(wishlists.id, existing[0].id));
      return { saved: false };
    }

    await db.insert(wishlists).values({ userUid, productId });
    return { saved: true };
  } catch (error) {
    console.error('Database query failed in toggleWishlistItem:', error);
    throw new Error('Unable to update wishlist.', { cause: error });
  }
}

export async function subscribeNewsletter(email: string) {
  try {
    const normalized = email.trim().toLowerCase();
    await db
      .insert(newsletterSubscribers)
      .values({ email: normalized })
      .onConflictDoNothing();
    return { subscribed: true };
  } catch (error) {
    console.error('Database query failed in subscribeNewsletter:', error);
    throw new Error('Unable to subscribe right now.', { cause: error });
  }
}

export async function saveMediaAsset(filename: string, mimeType: string, dataBase64: string) {
  try {
    const [created] = await db
      .insert(mediaAssets)
      .values({ filename, mimeType, dataBase64 })
      .returning({ id: mediaAssets.id, filename: mediaAssets.filename, mimeType: mediaAssets.mimeType });
    return created;
  } catch (error) {
    console.error('Database query failed in saveMediaAsset:', error);
    throw new Error('Unable to upload image.', { cause: error });
  }
}

export async function getMediaAsset(id: number) {
  try {
    const [asset] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);
    return asset || null;
  } catch (error) {
    console.error('Database query failed in getMediaAsset:', error);
    throw new Error('Unable to retrieve image.', { cause: error });
  }
}

export async function getAdminStats() {
  try {
    await ensureSeeded();
    const [prodStats] = await db
      .select({
        totalProducts: sql<number>`COUNT(*)::int`,
        lowStockCount: sql<number>`COUNT(*) FILTER (WHERE ${products.stockQty} <= 10)::int`,
      })
      .from(products);

    const [orderStats] = await db
      .select({
        totalOrders: sql<number>`COUNT(*)::int`,
        totalRevenueInr: sql<number>`COALESCE(SUM(${orders.totalInr}), 0)::int`,
        pendingOrders: sql<number>`COUNT(*) FILTER (WHERE ${orders.orderStatus} = 'placed')::int`,
      })
      .from(orders);

    const [enquiryStats] = await db
      .select({
        totalEnquiries: sql<number>`COUNT(*)::int`,
        whatsappEnquiries: sql<number>`COUNT(*) FILTER (WHERE ${enquiries.source} LIKE 'whatsapp%')::int`,
        newEnquiries: sql<number>`COUNT(*) FILTER (WHERE ${enquiries.status} = 'new')::int`,
      })
      .from(enquiries);

    const [subscriberStats] = await db
      .select({
        totalSubscribers: sql<number>`COUNT(*)::int`,
      })
      .from(newsletterSubscribers);

    return {
      totalProducts: prodStats?.totalProducts ?? 0,
      lowStockCount: prodStats?.lowStockCount ?? 0,
      totalOrders: orderStats?.totalOrders ?? 0,
      totalRevenueInr: orderStats?.totalRevenueInr ?? 0,
      pendingOrders: orderStats?.pendingOrders ?? 0,
      totalEnquiries: enquiryStats?.totalEnquiries ?? 0,
      whatsappEnquiries: enquiryStats?.whatsappEnquiries ?? 0,
      newEnquiries: enquiryStats?.newEnquiries ?? 0,
      totalSubscribers: subscriberStats?.totalSubscribers ?? 0,
    };
  } catch (error) {
    console.error('Database query failed in getAdminStats:', error);
    throw new Error('Unable to load dashboard statistics.', { cause: error });
  }
}
