import { count } from 'drizzle-orm';
import { db } from './index.ts';
import { categories, products, siteSettings } from './schema.ts';

const STANDARD_POWERS = [
  '0.00 (Plano)',
  '-0.50',
  '-0.75',
  '-1.00',
  '-1.25',
  '-1.50',
  '-1.75',
  '-2.00',
  '-2.25',
  '-2.50',
  '-2.75',
  '-3.00',
  '-3.25',
  '-3.50',
  '-3.75',
  '-4.00',
  '-4.50',
  '-5.00',
  '-5.50',
  '-6.00',
];

const POWER_ONLY_RANGE = [
  '-0.50',
  '-0.75',
  '-1.00',
  '-1.25',
  '-1.50',
  '-1.75',
  '-2.00',
  '-2.25',
  '-2.50',
  '-2.75',
  '-3.00',
  '-3.25',
  '-3.50',
  '-3.75',
  '-4.00',
  '-4.50',
  '-5.00',
  '-5.50',
  '-6.00',
  '-6.50',
  '-7.00',
  '-7.50',
  '-8.00',
];

const DEFAULT_USAGE =
  'Wash and dry hands thoroughly before handling lenses. Inspect each lens for debris or tears before placement. Wear for no longer than the duration recommended by your eye care professional. Store reusable lenses in fresh multi-purpose disinfecting solution inside a clean lens case.';

const DEFAULT_SAFETY =
  'Contact lenses are regulated medical devices. Consult a qualified optometrist or ophthalmologist for an eye examination and valid prescription before wearing cosmetic or corrective lenses. Never sleep in lenses unless specifically prescribed, never share lenses, and discontinue wear immediately if redness, pain, or blurred vision occurs.';

const SEED_CATEGORIES = [
  {
    name: 'Natural Colour Lenses',
    slug: 'natural-colour-lenses',
    description: 'Subtle iris-blending shades designed for an effortless everyday finish.',
    sortOrder: 1,
    isActive: true,
  },
  {
    name: 'Premium Colour Lenses',
    slug: 'premium-colour-lenses',
    description: 'Luminous multi-tone cosmetic lenses crafted for dimension and radiance.',
    sortOrder: 2,
    isActive: true,
  },
  {
    name: 'Transparent Power Lenses',
    slug: 'transparent-power-lenses',
    description: 'Clear optical hydrogel lenses engineered for crisp daily vision correction.',
    sortOrder: 3,
    isActive: true,
  },
  {
    name: 'Daily Wear Lenses',
    slug: 'daily-wear-lenses',
    description: 'Fresh single-use daily disposable lenses with zero cleaning required.',
    sortOrder: 4,
    isActive: true,
  },
  {
    name: 'Monthly Wear Lenses',
    slug: 'monthly-wear-lenses',
    description: 'Breathable monthly replacement lenses balancing comfort and value.',
    sortOrder: 5,
    isActive: true,
  },
  {
    name: 'For Astigmatism (Toric)',
    slug: 'toric-astigmatism-lenses',
    description: 'Precision SPH, CYL, and AXIS lenses engineered for crisp astigmatism correction.',
    sortOrder: 6,
    isActive: true,
  },
];

const IMG_HAZEL = '/src/assets/images/lens_hazel_editorial_1796552661437.jpg';
const IMG_GREY = '/src/assets/images/lens_grey_editorial_1796552662112.jpg';
const IMG_HONEY = '/src/assets/images/lens_honey_editorial_1796552663997.jpg';
const IMG_BLUE_GREEN = '/src/assets/images/lens_blue_green_editorial_1796552664432.jpg';
const IMG_PACKAGING = '/src/assets/images/swakee_packaging_still_1796552664302.jpg';

const SEED_PRODUCTS = [
  {
    slug: 'swakee-velvet-hazel-monthly',
    name: 'Velvet Hazel Monthly',
    brand: 'SWAKEE',
    categorySlug: 'natural-colour-lenses',
    colour: 'Hazel',
    lensType: 'Natural Colour',
    lensMaterial: 'HEMA-NVP Hydrogel (Polymacon Blend)',
    waterContent: '42%',
    baseCurve: '8.6 mm',
    diameter: '14.2 mm',
    replacementSchedule: 'Monthly',
    availablePowers: STANDARD_POWERS,
    supportsPower: true,
    priceInr: 1299,
    originalPriceInr: 1599,
    discountPercent: 19,
    stockQty: 42,
    inStock: true,
    isBestSeller: true,
    isDemo: true,
    batchTraceabilityCode: 'SWK-DEMO-HZ2601',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [IMG_HAZEL, IMG_PACKAGING],
    description:
      'A warm, sunlit hazel shade with a softly feathered golden-brown inner starburst that blends seamlessly over dark and medium irises. Crafted as a demo catalogue listing — all specifications are editable by the store admin.',
    usageInstructions: DEFAULT_USAGE,
    safetyInformation: DEFAULT_SAFETY,
  },
  {
    slug: 'swakee-mist-pearl-grey-monthly',
    name: 'Mist Pearl Grey',
    brand: 'SWAKEE',
    categorySlug: 'premium-colour-lenses',
    colour: 'Grey',
    lensType: 'Premium Colour',
    lensMaterial: 'Silicone Hydrogel Blend',
    waterContent: '45%',
    baseCurve: '8.6 mm',
    diameter: '14.2 mm',
    replacementSchedule: 'Monthly',
    availablePowers: STANDARD_POWERS,
    supportsPower: true,
    priceInr: 1499,
    originalPriceInr: 1899,
    discountPercent: 21,
    stockQty: 30,
    inStock: true,
    isBestSeller: true,
    isDemo: true,
    batchTraceabilityCode: 'SWK-DEMO-GR2602',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [IMG_GREY, IMG_PACKAGING],
    description:
      'Refined alabaster-grey pigment framed by an ultra-delicate charcoal limbal ring for soft definition without harsh contrast. Sample demo listing editable from the admin dashboard.',
    usageInstructions: DEFAULT_USAGE,
    safetyInformation: DEFAULT_SAFETY,
  },
  {
    slug: 'swakee-nectar-honey-monthly',
    name: 'Nectar Honey Glow',
    brand: 'SWAKEE',
    categorySlug: 'premium-colour-lenses',
    colour: 'Honey',
    lensType: 'Premium Colour',
    lensMaterial: 'HEMA-NVP Hydrogel',
    waterContent: '42%',
    baseCurve: '8.6 mm',
    diameter: '14.2 mm',
    replacementSchedule: 'Monthly',
    availablePowers: STANDARD_POWERS,
    supportsPower: true,
    priceInr: 1399,
    originalPriceInr: 1749,
    discountPercent: 20,
    stockQty: 28,
    inStock: true,
    isBestSeller: true,
    isDemo: true,
    batchTraceabilityCode: 'SWK-DEMO-HN2603',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [IMG_HONEY, IMG_PACKAGING],
    description:
      'Luminous golden-honey amber designed to illuminate deeper Indian eye tones with natural daylight warmth and breathable comfort.',
    usageInstructions: DEFAULT_USAGE,
    safetyInformation: DEFAULT_SAFETY,
  },
  {
    slug: 'swakee-cocoa-silk-brown-daily',
    name: 'Cocoa Silk Brown Daily (10 Pack)',
    brand: 'SWAKEE',
    categorySlug: 'daily-wear-lenses',
    colour: 'Brown',
    lensType: 'Natural Colour',
    lensMaterial: 'Etafilcon A Hydrogel',
    waterContent: '55%',
    baseCurve: '8.5 mm',
    diameter: '14.0 mm',
    replacementSchedule: 'Daily',
    availablePowers: STANDARD_POWERS,
    supportsPower: true,
    priceInr: 999,
    originalPriceInr: 1249,
    discountPercent: 20,
    stockQty: 50,
    inStock: true,
    isBestSeller: true,
    isDemo: true,
    batchTraceabilityCode: 'SWK-DEMO-BR2604',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [IMG_HAZEL, IMG_HONEY, IMG_PACKAGING],
    description:
      'Rich espresso-brown daily disposable lenses that subtly brighten and enlarge the natural iris for fresh, hygienic single-day wear.',
    usageInstructions:
      'Single-use daily disposable lenses. Insert a fresh sterile pair each morning and discard immediately after removal. Do not reuse or store overnight.',
    safetyInformation: DEFAULT_SAFETY,
  },
  {
    slug: 'swakee-aegean-mist-blue-monthly',
    name: 'Aegean Mist Blue',
    brand: 'SWAKEE',
    categorySlug: 'premium-colour-lenses',
    colour: 'Blue',
    lensType: 'Premium Colour',
    lensMaterial: 'Silicone Hydrogel Blend',
    waterContent: '45%',
    baseCurve: '8.6 mm',
    diameter: '14.2 mm',
    replacementSchedule: 'Monthly',
    availablePowers: STANDARD_POWERS,
    supportsPower: true,
    priceInr: 1499,
    originalPriceInr: 1899,
    discountPercent: 21,
    stockQty: 19,
    inStock: true,
    isBestSeller: false,
    isDemo: true,
    batchTraceabilityCode: 'SWK-DEMO-BL2605',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [IMG_BLUE_GREEN, IMG_PACKAGING],
    description:
      'A serene dusty ocean-blue shade layered with subtle grey-taupe striations for an understated, natural editorial look.',
    usageInstructions: DEFAULT_USAGE,
    safetyInformation: DEFAULT_SAFETY,
  },
  {
    slug: 'swakee-jade-botanical-green-quarterly',
    name: 'Jade Botanical Green',
    brand: 'SWAKEE',
    categorySlug: 'natural-colour-lenses',
    colour: 'Green',
    lensType: 'Natural Colour',
    lensMaterial: 'HEMA-NVP Hydrogel',
    waterContent: '40%',
    baseCurve: '8.6 mm',
    diameter: '14.2 mm',
    replacementSchedule: 'Quarterly',
    availablePowers: STANDARD_POWERS,
    supportsPower: true,
    priceInr: 1599,
    originalPriceInr: 1999,
    discountPercent: 20,
    stockQty: 22,
    inStock: true,
    isBestSeller: false,
    isDemo: true,
    batchTraceabilityCode: 'SWK-DEMO-GN2606',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [IMG_BLUE_GREEN, IMG_HAZEL, IMG_PACKAGING],
    description:
      'Muted sage and botanical jade tones blended with a gentle olive inner halo for organic depth under both indoor and daylight conditions.',
    usageInstructions: DEFAULT_USAGE,
    safetyInformation: DEFAULT_SAFETY,
  },
  {
    slug: 'swakee-clair-aqua-power-monthly',
    name: 'Clair Aqua Transparent Power (6 Pack)',
    brand: 'SWAKEE',
    categorySlug: 'transparent-power-lenses',
    colour: 'Clear',
    lensType: 'Transparent Power',
    lensMaterial: 'Silicone Hydrogel (High Dk/t)',
    waterContent: '55%',
    baseCurve: '8.6 mm',
    diameter: '14.2 mm',
    replacementSchedule: 'Monthly',
    availablePowers: POWER_ONLY_RANGE,
    supportsPower: true,
    priceInr: 1149,
    originalPriceInr: 1399,
    discountPercent: 18,
    stockQty: 65,
    inStock: true,
    isBestSeller: true,
    isDemo: true,
    batchTraceabilityCode: 'SWK-DEMO-CL2607',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [IMG_PACKAGING],
    description:
      'Crystal-clear transparent monthly prescription contact lenses with high moisture retention and smooth tapered edges for all-day clarity.',
    usageInstructions: DEFAULT_USAGE,
    safetyInformation: DEFAULT_SAFETY,
  },
  {
    slug: 'swakee-clair-pure-daily-power',
    name: 'Clair Pure Daily Power (30 Pack)',
    brand: 'SWAKEE',
    categorySlug: 'daily-wear-lenses',
    colour: 'Clear',
    lensType: 'Transparent Power',
    lensMaterial: 'Methafilcon A Hydrogel',
    waterContent: '58%',
    baseCurve: '8.5 mm',
    diameter: '14.2 mm',
    replacementSchedule: 'Daily',
    availablePowers: POWER_ONLY_RANGE,
    supportsPower: true,
    priceInr: 1699,
    originalPriceInr: 1999,
    discountPercent: 15,
    stockQty: 34,
    inStock: true,
    isBestSeller: false,
    isDemo: true,
    batchTraceabilityCode: 'SWK-DEMO-CD2608',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [IMG_PACKAGING],
    description:
      'Single-use daily transparent prescription lenses packaged in 30 sterile blister packs for effortless travel, workdays, and sensitive eyes.',
    usageInstructions:
      'Single-use daily disposable lenses. Insert a fresh sterile lens each day and discard after removal. Follow your optometrist wearing schedule.',
    safetyInformation: DEFAULT_SAFETY,
  },
  {
    slug: 'swakee-clair-toric-astigmatism-monthly',
    name: 'Clair Toric Astigmatism Monthly (6 Pack)',
    brand: 'SWAKEE',
    categorySlug: 'toric-astigmatism-lenses',
    colour: 'Clear',
    lensType: 'Toric Astigmatism',
    lensMaterial: 'Silicone Hydrogel Toric (High Dk/t)',
    waterContent: '55%',
    baseCurve: '8.6 mm',
    diameter: '14.5 mm',
    replacementSchedule: 'Monthly',
    availablePowers: POWER_ONLY_RANGE,
    supportsPower: true,
    priceInr: 1699,
    originalPriceInr: 2099,
    discountPercent: 19,
    stockQty: 36,
    inStock: true,
    isBestSeller: true,
    isDemo: true,
    batchTraceabilityCode: 'SWK-DEMO-TR2609',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [IMG_PACKAGING],
    description:
      'Stabilised toric silicone hydrogel contact lenses supporting full SPH, CYL (-0.75 to -2.25), and AXIS (10° to 180°) prescription configuration for sharp astigmatism clarity.',
    usageInstructions:
      'Wash and dry hands thoroughly before handling lenses. Align orientation mark gently as advised by your optometrist. Store in fresh disinfecting solution after each wear.',
    safetyInformation:
      'Toric lenses require an accurate SPH, CYL, and AXIS prescription from a qualified optometrist or ophthalmologist. Never wear lenses outside your verified prescription parameters.',
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    try {
      const [{ value: catCount }] = await db.select({ value: count() }).from(categories);
      if (catCount === 0) {
        await db.insert(categories).values(SEED_CATEGORIES).onConflictDoNothing();
      }

      const [{ value: prodCount }] = await db.select({ value: count() }).from(products);
      if (prodCount === 0) {
        await db.insert(products).values(SEED_PRODUCTS).onConflictDoNothing();
      }

      const [{ value: settingsCount }] = await db.select({ value: count() }).from(siteSettings);
      if (settingsCount === 0) {
        await db
          .insert(siteSettings)
          .values({
            key: 'main',
            whatsappNumber: '919019991541',
            announcementText:
              'Complimentary shipping across India on orders above ₹2,000 · Optical guidance available on WhatsApp',
            heroHeadline: 'A New Look. A New You.',
            heroSubheading:
              'Discover beautiful contact lenses designed to complement your style.',
            heroImageUrl: '/src/assets/images/swakee_hero_campaign_1796552660967.jpg',
            instagramHandle: '@swakee.lenses',
            supportEmail: 'care@swakee.in',
            freeDeliveryThresholdInr: 2000,
            standardDeliveryFeeInr: 99,
            gaMeasurementId: '',
            gstin: 'To be configured in Admin Settings',
          })
          .onConflictDoNothing();
      }
    } catch (error) {
      seedPromise = null;
      console.error('Database seed check failed:', error);
      throw error;
    }
  })();

  return seedPromise;
}
