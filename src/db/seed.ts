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
  {
    name: 'Lens Care & Solutions',
    slug: 'lens-care-solutions',
    description: 'Multi-purpose disinfecting and hydrating lens care solutions.',
    sortOrder: 7,
    isActive: true,
  },
];

const SEED_PRODUCTS = [
  {
    slug: 'alcon-air-optix-plus-hydraglyde',
    name: 'Air Optix Plus HydraGlyde (6 Pack)',
    brand: 'Alcon',
    categorySlug: 'transparent-power-lenses',
    colour: 'Clear',
    lensType: 'Transparent Power',
    lensMaterial: 'Lotrafilcon B (Silicone Hydrogel)',
    waterContent: '33%',
    baseCurve: '8.6 mm',
    diameter: '14.2 mm',
    replacementSchedule: 'Monthly',
    availablePowers: [
      '-0.50', '-0.75', '-1.00', '-1.25', '-1.50', '-1.75', '-2.00', '-2.25',
      '-2.50', '-2.75', '-3.00', '-3.25', '-3.50', '-3.75', '-4.00', '-4.25',
      '-4.50', '-4.75', '-5.00', '-5.50', '-6.00', '-6.50', '-7.00', '-7.50',
      '-8.00', '-8.50', '-9.00', '-9.50', '-10.00', '+0.50', '+1.00', '+1.50',
      '+2.00', '+2.50', '+3.00', '+3.50', '+4.00',
    ],
    supportsPower: true,
    priceInr: 3050,
    originalPriceInr: 3050,
    discountPercent: 0,
    stockQty: 40,
    inStock: true,
    isBestSeller: true,
    isDemo: false,
    batchTraceabilityCode: 'ALC-AOHG-2026',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [
      '/assets/alcon/airoptix_hydraglyde_6pk.jpg',
      '/assets/aistudio/WhatsApp_Image_2026-12-15_at_9.25.30_PM_ebb66c85.jpeg',
    ],
    description:
      'Monthly replacement silicone hydrogel contact lenses (6 lenses/box) combining SmartShield Technology and HydraGlyde Moisture Matrix for lasting surface moisture and comfortable daily wear.',
    usageInstructions:
      'Monthly replacement lenses require proper cleaning, rinsing, and storage in fresh disinfecting solution after each wear. Replace every 30 days. Never sleep in lenses unless specifically prescribed.',
    safetyInformation:
      'All contact lenses must be selected using a valid contact lens prescription. Confirm SPH and BC/DIA with a qualified optometrist before wearing.',
  },
  {
    slug: 'alcon-air-optix-plus-hydraglyde-3pack',
    name: 'Air Optix Plus HydraGlyde Monthly (3 Lens Pack)',
    brand: 'Alcon',
    categorySlug: 'transparent-power-lenses',
    colour: 'Clear',
    lensType: 'Transparent Power',
    lensMaterial: 'Lotrafilcon B (Silicone Hydrogel)',
    waterContent: '33%',
    baseCurve: '8.6 mm',
    diameter: '14.2 mm',
    replacementSchedule: 'Monthly',
    availablePowers: POWER_ONLY_RANGE,
    supportsPower: true,
    priceInr: 1499,
    originalPriceInr: 1499,
    discountPercent: 0,
    stockQty: 40,
    inStock: true,
    isBestSeller: true,
    isDemo: false,
    batchTraceabilityCode: 'ALC-AOHG3-2026',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [
      '/assets/alcon/airoptix_hydraglyde_3pk.jpg',
      '/assets/aistudio/WhatsApp_Image_2026-12-15_at_9.25.30_PM_ebb66c85.jpeg',
    ],
    description:
      'Monthly replacement breathable silicone hydrogel contact lenses (3 lenses/box) featuring SmartShield Technology and HydraGlyde Moisture Matrix for lasting surface hydration.',
    usageInstructions:
      'Wash and dry hands before handling lenses. Clean and store monthly lenses in fresh multi-purpose disinfecting solution after each wear, and replace every 30 days.',
    safetyInformation:
      'Contact lenses are regulated medical devices. Select your power from a current contact lens prescription issued by a qualified optometrist.',
  },
  {
    slug: 'alcon-air-optix-plus-hydraglyde-astigmatism-3pack',
    name: 'Air Optix Plus HydraGlyde for Astigmatism Monthly (3 Lens Pack)',
    brand: 'Alcon',
    categorySlug: 'toric-astigmatism-lenses',
    colour: 'Clear',
    lensType: 'Toric Astigmatism',
    lensMaterial: 'Lotrafilcon B (Silicone Hydrogel Toric)',
    waterContent: '33%',
    baseCurve: '8.7 mm',
    diameter: '14.5 mm',
    replacementSchedule: 'Monthly',
    availablePowers: POWER_ONLY_RANGE,
    supportsPower: true,
    priceInr: 1895,
    originalPriceInr: 1895,
    discountPercent: 0,
    stockQty: 35,
    inStock: true,
    isBestSeller: true,
    isDemo: false,
    batchTraceabilityCode: 'ALC-AOTR3-2026',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [
      '/assets/alcon/airoptix_astigmatism_3pk.jpg',
      '/assets/aistudio/shopping_25edced4.webp',
    ],
    description:
      'Monthly replacement toric silicone hydrogel contact lenses (3 lenses/box) engineered for astigmatism with Precision Balance 8|4 stabilisation and HydraGlyde surface moisture.',
    usageInstructions:
      'Wash hands before handling. Clean and disinfect reusable monthly toric lenses in fresh lens solution after each wear, and replace every 30 days.',
    safetyInformation:
      'Toric lenses require an accurate SPH, CYL, AXIS, and BC/DIA prescription from a qualified optometrist or ophthalmologist.',
  },
  {
    slug: 'alcon-precision1-daily-30pack',
    name: 'Precision1 Daily (30 Lens Pack)',
    brand: 'Alcon',
    categorySlug: 'daily-wear-lenses',
    colour: 'Clear',
    lensType: 'Transparent Power',
    lensMaterial: 'Verofilcon A (SMARTSURFACE Silicone Hydrogel)',
    waterContent: '51% Core / >80% Surface',
    baseCurve: '8.3 mm',
    diameter: '14.2 mm',
    replacementSchedule: 'Daily',
    availablePowers: POWER_ONLY_RANGE,
    supportsPower: true,
    priceInr: 2570,
    originalPriceInr: 2570,
    discountPercent: 0,
    stockQty: 36,
    inStock: true,
    isBestSeller: true,
    isDemo: false,
    batchTraceabilityCode: 'ALC-PR1D-2026',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: ['/assets/alcon/precision1_30pk.jpg'],
    description:
      'Daily disposable silicone hydrogel contact lenses (30 lenses/box) featuring SMARTSURFACE Technology for dependable visual clarity and all-day moisture.',
    usageInstructions:
      'Single-use daily disposable lenses. Insert a fresh sterile lens each morning and discard immediately after removal.',
    safetyInformation:
      'Select powers from a valid optical prescription. Never reuse or sleep in daily disposable lenses.',
  },
  {
    slug: 'alcon-precision1-astigmatism-daily-30pack',
    name: 'Precision1 for Astigmatism Daily (30 Lens Pack)',
    brand: 'Alcon',
    categorySlug: 'toric-astigmatism-lenses',
    colour: 'Clear',
    lensType: 'Toric Astigmatism',
    lensMaterial: 'Verofilcon A (SMARTSURFACE Toric)',
    waterContent: '51% Core / >80% Surface',
    baseCurve: '8.5 mm',
    diameter: '14.5 mm',
    replacementSchedule: 'Daily',
    availablePowers: POWER_ONLY_RANGE,
    supportsPower: true,
    priceInr: 3200,
    originalPriceInr: 3200,
    discountPercent: 0,
    stockQty: 28,
    inStock: true,
    isBestSeller: false,
    isDemo: false,
    batchTraceabilityCode: 'ALC-PR1T-2026',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [
      '/assets/alcon/precision1_astigmatism_30pk.jpg',
      '/assets/aistudio/AlconPRECISION1forAstigmatismOneDayContactLenses_30Lensbox_-1_08395a7b.webp',
    ],
    description:
      'Daily disposable toric silicone hydrogel contact lenses for astigmatism (30 lenses/box), combining SMARTSURFACE hydration with Precision Balance 8|4 stability.',
    usageInstructions:
      'Single-use daily disposable toric lenses. Insert a fresh sterile lens daily and discard after removal.',
    safetyInformation:
      'Confirm full SPH, CYL, AXIS, and fitting parameters from your optometrist prescription before ordering.',
  },
  {
    slug: 'alcon-dailies-total1-daily-30pack',
    name: 'Dailies Total1 Daily (30 Lens Pack)',
    brand: 'Alcon',
    categorySlug: 'daily-wear-lenses',
    colour: 'Clear',
    lensType: 'Transparent Power',
    lensMaterial: 'Delefilcon A (Water Gradient Silicone Hydrogel)',
    waterContent: '33% Core / >80% Surface',
    baseCurve: '8.5 mm',
    diameter: '14.1 mm',
    replacementSchedule: 'Daily',
    availablePowers: POWER_ONLY_RANGE,
    supportsPower: true,
    priceInr: 3500,
    originalPriceInr: 3500,
    discountPercent: 0,
    stockQty: 30,
    inStock: true,
    isBestSeller: true,
    isDemo: false,
    batchTraceabilityCode: 'ALC-DT1D-2026',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [
      '/assets/alcon/dailies_total1_30pk.jpg',
      '/assets/aistudio/shopping__1__7f020e2b.webp',
    ],
    description:
      'Daily disposable water-gradient silicone hydrogel contact lenses (30 lenses/box) designed for ultra-smooth comfort with nearly 100% water at the outer lens surface.',
    usageInstructions:
      'Single-use daily disposable lenses. Wear once and discard after removal; no cleaning solution required.',
    safetyInformation:
      'Contact lenses require a current eye examination and prescription from a qualified eye care practitioner.',
  },
  {
    slug: 'alcon-optifree-puremoist-300ml',
    name: 'Opti-Free PureMoist Multi-Purpose Solution (300 ml)',
    brand: 'Alcon',
    categorySlug: 'lens-care-solutions',
    colour: 'Clear',
    lensType: 'Lens Care Solution',
    lensMaterial: 'HydraGlyde Moisture Matrix + POLYQUAD & ALDOX',
    waterContent: 'Sterile Isotonic Solution',
    baseCurve: 'N/A',
    diameter: '300 ml',
    replacementSchedule: 'Multi-Purpose',
    availablePowers: ['300 ml Bottle + Lens Case'],
    supportsPower: false,
    priceInr: 839,
    originalPriceInr: 839,
    discountPercent: 0,
    stockQty: 50,
    inStock: true,
    isBestSeller: true,
    isDemo: false,
    batchTraceabilityCode: 'ALC-OFPM300-2026',
    gstRatePercent: 12,
    hsnCode: '33079090',
    images: ['/assets/alcon/optifree_300ml.jpg'],
    description:
      'Alcon Opti-Free PureMoist 300 ml multi-purpose disinfecting solution with HydraGlyde Moisture Matrix for up to 16 hours of lens hydration. Suitable for soft and silicone hydrogel contact lenses. Includes a complimentary sterile lens case.',
    usageInstructions:
      'Rub each side of reusable lenses for 20 seconds, rinse thoroughly with Opti-Free PureMoist, and soak in a closed lens case filled with fresh solution for at least 6 hours before wearing.',
    safetyInformation:
      'Never reuse solution from your lens case or use tap water on contact lenses. Discard remaining solution 6 months after opening.',
  },
  {
    slug: 'alcon-optifree-puremoist-90ml',
    name: 'Opti-Free PureMoist Multi-Purpose Solution (90 ml)',
    brand: 'Alcon',
    categorySlug: 'lens-care-solutions',
    colour: 'Clear',
    lensType: 'Lens Care Solution',
    lensMaterial: 'HydraGlyde Moisture Matrix + POLYQUAD & ALDOX',
    waterContent: 'Sterile Isotonic Solution',
    baseCurve: 'N/A',
    diameter: '90 ml',
    replacementSchedule: 'Multi-Purpose',
    availablePowers: ['90 ml Travel Pack'],
    supportsPower: false,
    priceInr: 325,
    originalPriceInr: 325,
    discountPercent: 0,
    stockQty: 60,
    inStock: true,
    isBestSeller: false,
    isDemo: false,
    batchTraceabilityCode: 'ALC-OFPM90-2026',
    gstRatePercent: 12,
    hsnCode: '33079090',
    images: ['/assets/alcon/optifree_90ml.jpg'],
    description:
      'Travel-friendly 90 ml bottle of Alcon Opti-Free PureMoist multi-purpose disinfecting solution with HydraGlyde Moisture Matrix to clean, rinse, disinfect, and store all soft and silicone hydrogel contact lenses.',
    usageInstructions:
      'Rub each side of the lens for 20 seconds, rinse thoroughly, and soak overnight (minimum 6 hours) in fresh Opti-Free PureMoist solution.',
    safetyInformation:
      'For external optical lens care only. Never top off old solution and check expiry before use.',
  },
  {
    slug: 'alcon-freshlook-circle-colour-daily-10pack',
    name: 'FreshLook Circle+Colour Daily (10 Lens Pack)',
    brand: 'Alcon',
    categorySlug: 'daily-wear-lenses',
    colour: 'Allure Grey',
    lensType: 'Premium Colour',
    lensMaterial: 'Nelfilcon A (PVA Hydrogel)',
    waterContent: '69%',
    baseCurve: '8.6 mm',
    diameter: '13.8 mm',
    replacementSchedule: 'Daily',
    availablePowers: STANDARD_POWERS,
    supportsPower: true,
    priceInr: 1725,
    originalPriceInr: 1725,
    discountPercent: 0,
    stockQty: 34,
    inStock: true,
    isBestSeller: true,
    isDemo: false,
    batchTraceabilityCode: 'ALC-FLCC10-2026',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [
      '/assets/alcon/freshlook_circle_color.jpg',
      '/assets/alcon/freshlook_circle_shades.jpg',
    ],
    description:
      'Daily disposable limbal-ring colour lenses (10 lenses/box) designed to softly define and brighten dark eyes. Available shades: Allure Grey, Allure Hazel, Allure Blue.',
    usageInstructions:
      'Single-use daily cosmetic & prescription lenses. Apply a fresh sterile pair each day and discard after removal.',
    safetyInformation:
      'Even zero-power (0.00 Plano) coloured lenses are medical devices. Confirm base curve and eye suitability with an optometrist.',
  },
  {
    slug: 'alcon-freshlook-oneday-colour-daily-10pack',
    name: 'FreshLook One-Day Color Daily (10 Lens Pack)',
    brand: 'Alcon',
    categorySlug: 'daily-wear-lenses',
    colour: 'Pure Hazel',
    lensType: 'Natural Colour',
    lensMaterial: 'Nelfilcon A (3-in-1 Colour Blend)',
    waterContent: '69%',
    baseCurve: '8.6 mm',
    diameter: '13.8 mm',
    replacementSchedule: 'Daily',
    availablePowers: STANDARD_POWERS,
    supportsPower: true,
    priceInr: 1725,
    originalPriceInr: 1725,
    discountPercent: 0,
    stockQty: 38,
    inStock: true,
    isBestSeller: true,
    isDemo: false,
    batchTraceabilityCode: 'ALC-FL1D10-2026',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [
      '/assets/alcon/freshlook_oneday.jpg',
      '/assets/alcon/freshlook_oneday_shades.jpg',
    ],
    description:
      'Daily disposable 3-in-1 colour-blending contact lenses (10 lenses/box) with Lightstream comfort for natural everyday eye colour enhancement. Available shades: Grey, Green, Pure Hazel, Blue.',
    usageInstructions:
      'Single-use daily disposable lenses. Wear once and discard after use; never sleep in daily lenses.',
    safetyInformation:
      'Even 0.00 Plano cosmetic lenses require an optometrist fitting check and valid contact lens prescription.',
  },
  {
    slug: 'alcon-freshlook-airoptix-colors-monthly-2pack',
    name: 'FreshLook Air Optix Colors Monthly (2 Lens Pack)',
    brand: 'Alcon',
    categorySlug: 'premium-colour-lenses',
    colour: 'Pure Hazel',
    lensType: 'Premium Colour',
    lensMaterial: 'Lotrafilcon B (Silicone Hydrogel Colour)',
    waterContent: '33%',
    baseCurve: '8.6 mm',
    diameter: '14.2 mm',
    replacementSchedule: 'Monthly',
    availablePowers: STANDARD_POWERS,
    supportsPower: true,
    priceInr: 1825,
    originalPriceInr: 1825,
    discountPercent: 0,
    stockQty: 32,
    inStock: true,
    isBestSeller: true,
    isDemo: false,
    batchTraceabilityCode: 'ALC-FLAOC2-2026',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: [
      '/assets/alcon/freshlook_airoptix_colors.jpg',
      '/assets/alcon/freshlook_airoptix_shades.jpg',
    ],
    description:
      'Breathable monthly silicone hydrogel coloured contact lenses (2 lenses/box) featuring 3-in-1 colour technology embedded inside the lens for high oxygen transmission. Available shades: Pure Hazel, Blue, Gray, Green, Brown, Honey, Brilliant Blue, Gemstone Green, Sterling Gray.',
    usageInstructions:
      'Wash hands before handling. Clean and disinfect monthly coloured lenses in fresh lens care solution after each wear, and replace after 30 days.',
    safetyInformation:
      'Contact lenses are regulated medical devices. Always consult a qualified optometrist before wearing cosmetic or power lenses.',
  },
  {
    slug: 'swakee-leakproof-lens-case',
    name: 'Minimalist Leak-Proof Lens Case',
    brand: 'SWAKEE',
    categorySlug: 'lens-care-solutions',
    colour: 'Ivory & Lavender',
    lensType: 'Lens Care Solution',
    lensMaterial: 'Medical-Grade BPA-Free Polypropylene',
    waterContent: 'Leak-Proof Screw Seal',
    baseCurve: 'Standard Lens Fit',
    diameter: 'Compact 62 × 30 mm',
    replacementSchedule: 'Multi-Purpose',
    availablePowers: ['Single Case (L / R Caps)'],
    supportsPower: false,
    priceInr: 149,
    originalPriceInr: 199,
    discountPercent: 25,
    stockQty: 75,
    inStock: true,
    isBestSeller: true,
    isDemo: false,
    batchTraceabilityCode: 'SWK-CASE-LP26',
    gstRatePercent: 12,
    hsnCode: '39231090',
    images: ['/src/assets/images/swakee_lens_case_duo_1797510040451.jpg'],
    description:
      'Leak-proof precision screw-cap contact lens storage case crafted in SWAKEE signature ivory and muted lavender finish with raised Left (L) and Right (R) tactile markings for hygienic daily soaking.',
    usageInstructions:
      'Rinse both wells and caps with fresh multi-purpose disinfecting solution (never tap water) before first use and after each wear. Fill wells with fresh solution and air-dry open during the day.',
    safetyInformation:
      'Eye care practitioners recommend replacing your contact lens case every 1 to 3 months to maintain optimal hygiene and prevent biofilm buildup.',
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
              'Complimentary shipping across Bangalore on orders above ₹2,000 · Optical guidance available on WhatsApp',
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
