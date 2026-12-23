import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import type { Product } from '../types/store';
import { useStore } from '../context/StoreContext';
import {
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatInr,
  logWhatsAppEnquiry,
} from '../utils/whatsapp';

import { EyeTryOn } from '../components/EyeTryOn';

const CYL_OPTIONS = ['-0.75', '-1.25', '-1.75', '-2.25'];
const AXIS_OPTIONS = Array.from({ length: 18 }, (_, i) => `${(i + 1) * 10}°`);
const ADD_OPTIONS = ['LOW (+0.75 to +1.25)', 'MED (+1.50 to +1.75)', 'HIGH (+2.00 to +2.50)'];

const SHADE_SWATCH_MAP: Record<string, string> = {
  hazel: '#B48344',
  'pure hazel': '#B48344',
  'allure hazel': '#A6753D',
  brown: '#7A4E2D',
  grey: '#949CA4',
  gray: '#949CA4',
  'allure grey': '#8B939A',
  'sterling gray': '#A6AFB7',
  blue: '#5482A6',
  'allure blue': '#4E7B9E',
  'brilliant blue': '#2F6FB2',
  'dream blue': '#3E7CB1',
  green: '#558468',
  'gemstone green': '#377858',
  'glory green': '#4C8B64',
  'lively hazel': '#B58445',
  'groovy gray': '#8E969E',
  'jazzy brown': '#7D5132',
  honey: '#D49B3B',
  'cute honey': '#D39C3E',
  'trendy turquoise': '#3AA3A6',
  'posh purple': '#7E5E9B',
  'icy blue': '#4E89B8',
  'mystery hazel': '#A97841',
  'pretty purple': '#8561A4',
  'naughty brown': '#744A2B',
  'happy honey': '#D59F3B',
  'tricky turquoise': '#36A3A3',
  'sporty brown': '#7B4E2D',
  'cool blue': '#3D7CB4',
  'so purple': '#7D5B9E',
  'aqua marine': '#2FA4A9',
  'true hazel': '#B07F42',
  'bold green': '#3D855E',
  'magic gray': '#8E969E',
  'breeze blue': '#4E89B8',
  'hip hop hazel': '#B07F42',
  'salsa gray': '#8A939B',
  'peppy brown': '#7A4E2D',
  'calypso green': '#3F8A66',
  'purple aura': '#7F5B9F',
  'spicy gray': '#868E96',
  'envy green': '#3C8C5E',
  turquoise: '#32A8A8',
  'mel green': '#4E8A63',
  'golden hazel': '#C28F41',
  'marroni brown': '#6F462C',
  'sepia gray': '#8A8984',
  'storm gray': '#6F7982',
};

function extractAvailableShades(description: string): string[] {
  const match = description.match(/Available shades:\s*([^\n.]+)/i);
  if (!match) return [];
  return match[1]
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function mapShadeToTryOn(shade: string): string {
  const s = shade.toLowerCase();
  if (s.includes('hazel')) return 'Hazel';
  if (s.includes('brown')) return 'Brown';
  if (s.includes('grey') || s.includes('gray')) return 'Grey';
  if (s.includes('blue')) return 'Blue';
  if (s.includes('green')) return 'Green';
  if (s.includes('honey')) return 'Honey';
  return 'Hazel';
}

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    settings,
    addToCart,
    wishlistIds,
    toggleWishlist,
    firebaseUser,
    signInWithGoogle,
    getIdToken,
    showToast,
  } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  const [samePowerBothEyes, setSamePowerBothEyes] = useState(true);
  const [selectedShade, setSelectedShade] = useState('');
  const [rightPower, setRightPower] = useState('0.00 (Plano)');
  const [leftPower, setLeftPower] = useState('0.00 (Plano)');
  const [includeAstigmatism, setIncludeAstigmatism] = useState(false);
  const [rightCyl, setRightCyl] = useState('-0.75');
  const [leftCyl, setLeftCyl] = useState('-0.75');
  const [rightAxis, setRightAxis] = useState('180°');
  const [leftAxis, setLeftAxis] = useState('180°');
  const [rightAdd, setRightAdd] = useState('LOW (+0.75 to +1.25)');
  const [leftAdd, setLeftAdd] = useState('LOW (+0.75 to +1.25)');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'usage' | 'safety'>('description');

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const fetchProduct = async (productSlug: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(productSlug)}`);
      if (!res.ok) {
        throw new Error(res.status === 404 ? 'Product not found.' : 'Unable to load product.');
      }
      const data = (await res.json()) as Product;
      setProduct(data);
      const shades = extractAvailableShades(data.description);
      setSelectedShade(shades[0] || data.colour);
      const defaultPw = data.availablePowers[0] || '0.00 (Plano)';
      setRightPower(defaultPw);
      setLeftPower(defaultPw);
      const toricMatch =
        data.lensType.toLowerCase().includes('toric') ||
        data.categorySlug === 'toric-astigmatism-lenses';
      setIncludeAstigmatism(toricMatch);
      setRightCyl('-0.75');
      setLeftCyl('-0.75');
      setRightAxis('180°');
      setLeftAxis('180°');
      setRightAdd('LOW (+0.75 to +1.25)');
      setLeftAdd('LOW (+0.75 to +1.25)');
      setSelectedImageIdx(0);
    } catch (err: any) {
      setError(err.message || 'Could not load product.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (slug) {
      void fetchProduct(slug);
    }
  }, [slug]);

  // Dynamic SEO title & Schema.org Product JSON-LD
  useEffect(() => {
    if (!product) return;
    document.title = `${product.name} (${product.colour}) | SWAKEE Contact Lenses`;

    const scriptId = 'swakee-product-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    const ld: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      brand: { '@type': 'Brand', name: product.brand },
      description: product.description,
      color: product.colour,
      sku: product.batchTraceabilityCode,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: product.priceInr,
        availability: product.inStock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      },
    };
    if (product.reviewCount > 0 && product.ratingAverage !== null) {
      ld.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: product.ratingAverage,
        reviewCount: product.reviewCount,
      };
    }
    script.textContent = JSON.stringify(ld);

    return () => {
      document.getElementById(scriptId)?.remove();
    };
  }, [product]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div className="aspect-[4/3] animate-pulse rounded-3xl bg-[#F2ECE4]" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-[#EFEAF4]" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-[#EFEAF4]" />
            <div className="h-32 w-full animate-pulse rounded-2xl bg-[#F2ECE4]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-editorial text-4xl text-[#1D1B1E]">{error || 'Product not found'}</h1>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1D1B1E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]"
        >
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const availableShades = extractAvailableShades(product.description);
  const activeColour = selectedShade || product.colour;
  const isSolution =
    !product.supportsPower || product.lensType === 'Lens Care Solution';
  const isToricProduct =
    product.lensType.toLowerCase().includes('toric') ||
    product.categorySlug === 'toric-astigmatism-lenses';
  const isMultifocalProduct = product.lensType.toLowerCase().includes('multifocal');
  const isSphOnly = /\bSPH[\s-]?only\b|\bspherical\s*\(SPH\s*only\)/i.test(product.description);
  const toricActive =
    !isSolution && !isMultifocalProduct && !isSphOnly && (isToricProduct || includeAstigmatism);
  const cylMaxMatch = product.description.match(/CYL up to (-?\d+(?:\.\d+)?)/i);
  const maxCylMagnitude = cylMaxMatch ? Math.abs(parseFloat(cylMaxMatch[1])) : null;
  const isCelebrationColorToric = product.slug === 'celebration-yearly-color-toric-pair';
  const isCelebrationDisposableColorToric =
    product.slug === 'celebration-disposable-color-toric-pair';
  const isPolyliteOneDayColorToric = product.slug === 'polylite-oneday-color-toric-10pack';
  const isBrownSelected = activeColour.toLowerCase().includes('brown');
  const availableCylOptions = isCelebrationColorToric
    ? ['-1.00', '-1.50', '-2.00', '-2.50']
    : isCelebrationDisposableColorToric
      ? isBrownSelected
        ? ['-0.75', '-1.25', '-1.75', '-2.25']
        : ['-0.75', '-1.25', '-1.75', '-2.25', '-2.75']
      : isPolyliteOneDayColorToric
        ? ['-0.75', '-1.25', '-1.75']
        : maxCylMagnitude
          ? CYL_OPTIONS.filter((c) => Math.abs(parseFloat(c)) <= maxCylMagnitude)
          : CYL_OPTIONS;
  const availableAxisOptions = isCelebrationColorToric
    ? activeColour.toLowerCase().includes('gray') || activeColour.toLowerCase().includes('grey')
      ? ['10°', '20°', '40°', '60°', '80°', '90°', '100°', '120°', '140°', '160°', '170°', '180°']
      : ['10°', '20°', '80°', '90°', '100°', '160°', '170°', '180°']
    : isCelebrationDisposableColorToric
      ? isBrownSelected
        ? ['10°', '20°', '40°', '60°', '90°', '120°', '140°', '160°', '170°', '180°']
        : ['10°', '20°', '40°', '60°', '80°', '90°', '100°', '120°', '140°', '160°', '170°', '180°']
      : isPolyliteOneDayColorToric
        ? ['20°', '90°', '160°', '180°']
        : AXIS_OPTIONS;
  const effectiveRightCyl = availableCylOptions.includes(rightCyl)
    ? rightCyl
    : availableCylOptions[0] || '-0.75';
  const effectiveLeftCyl = availableCylOptions.includes(leftCyl)
    ? leftCyl
    : availableCylOptions[0] || '-0.75';
  const effectiveRightAxis = availableAxisOptions.includes(rightAxis)
    ? rightAxis
    : availableAxisOptions[availableAxisOptions.length - 1] || '180°';
  const effectiveLeftAxis = availableAxisOptions.includes(leftAxis)
    ? leftAxis
    : availableAxisOptions[availableAxisOptions.length - 1] || '180°';
  const highPlusShadeRestricted =
    product.slug === 'celebration-yearly-color-pair' &&
    !['gray', 'grey', 'brown'].includes(activeColour.toLowerCase());
  const planoOnlyShadeRestricted =
    product.slug === 'polylite-oneday-color-10pack' &&
    !['magic gray', 'magic grey', 'sporty brown'].includes(activeColour.toLowerCase());
  const visiblePowers = planoOnlyShadeRestricted
    ? ['0.00 (Plano)']
    : highPlusShadeRestricted
      ? product.availablePowers.filter((pw) => !(pw.startsWith('+') && parseFloat(pw) > 10))
      : product.availablePowers;
  const effectiveRightPower = visiblePowers.includes(rightPower)
    ? rightPower
    : visiblePowers[0] || '0.00 (Plano)';
  const effectiveLeftPower = visiblePowers.includes(leftPower)
    ? leftPower
    : visiblePowers[0] || '0.00 (Plano)';
  const formattedRightPower = isSolution
    ? product.availablePowers[0] || 'Standard Pack'
    : isMultifocalProduct
      ? `SPH ${effectiveRightPower} / ADD ${rightAdd}`
      : toricActive
        ? `SPH ${effectiveRightPower} / CYL ${effectiveRightCyl} × ${effectiveRightAxis}`
        : effectiveRightPower;
  const formattedLeftPower = isSolution
    ? formattedRightPower
    : samePowerBothEyes
      ? formattedRightPower
      : isMultifocalProduct
        ? `SPH ${effectiveLeftPower} / ADD ${leftAdd}`
        : toricActive
          ? `SPH ${effectiveLeftPower} / CYL ${effectiveLeftCyl} × ${effectiveLeftAxis}`
          : effectiveLeftPower;
  const powerDisplay = isSolution
    ? formattedRightPower
    : samePowerBothEyes
      ? `Both Eyes: ${formattedRightPower}`
      : `Right (OD): ${formattedRightPower}, Left (OS): ${formattedLeftPower}`;
  const isSaved = wishlistIds.has(product.id);

  const waMessage = buildProductWhatsAppMessage({
    productName: product.name,
    colour: activeColour,
    power: powerDisplay,
    quantity,
    priceInr: product.priceInr * quantity,
  });
  const waUrl = buildWhatsAppUrl(settings?.whatsappNumber, waMessage);

  const handleAddToCart = () => {
    if (!product.inStock) return;
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      colour: activeColour,
      lensType: product.lensType,
      replacementSchedule: product.replacementSchedule,
      rightEyePower: formattedRightPower,
      leftEyePower: formattedLeftPower,
      quantity,
      unitPriceInr: product.priceInr,
      originalPriceInr: product.originalPriceInr,
      image: product.images[0] || '/src/assets/images/swakee_packaging_still_1796552664302.jpg',
      inStock: product.inStock,
      stockQty: product.stockQty,
    });
  };

  const handleWhatsAppClick = () => {
    void logWhatsAppEnquiry({
      source: 'whatsapp_product',
      productId: product.id,
      productName: product.name,
      colour: activeColour,
      power: powerDisplay,
      quantity,
      estimatedPriceInr: product.priceInr * quantity,
      message: waMessage,
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setReviewSubmitting(true);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not submit review.');
      } else {
        setReviewComment('');
        setReviewRating(5);
        showToast('Thank you for sharing your review.');
        await fetchProduct(product.slug);
      }
    } catch {
      showToast('Failed to submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const specRows = [
    ['Brand', product.brand],
    ['Lens Colour', product.colour],
    ['Lens Type', product.lensType],
    ['Lens Material', product.lensMaterial],
    ['Water Content', product.waterContent],
    ['Base Curve (BC)', product.baseCurve],
    ['Diameter (DIA)', product.diameter],
    ['Replacement Schedule', product.replacementSchedule],
    ['Stock Status', product.inStock ? `In Stock (${product.stockQty} available)` : 'Out of Stock'],
    ['Batch Traceability', product.batchTraceabilityCode],
    ['HSN / GST', `${product.hsnCode} (${product.gstRatePercent}% GST incl.)`],
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/shop"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C555E] hover:text-[#1D1B1E]"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      {/* Main Split: Sticky Gallery Left + Contiguous Purchase Module Right */}
      <div className="mt-6 grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-28 space-y-4">
            <div
              className={`overflow-hidden rounded-3xl border border-[#1D1B1E]/10 ${
                (product.images[selectedImageIdx] || product.images[0] || '').startsWith(
                  '/assets/',
                )
                  ? 'bg-white'
                  : 'bg-[#F2ECE4]'
              }`}
            >
              <img
                src={product.images[selectedImageIdx] || product.images[0]}
                alt={`${product.name} view ${selectedImageIdx + 1}`}
                referrerPolicy="no-referrer"
                className={`aspect-[4/3] w-full ${
                  (product.images[selectedImageIdx] || product.images[0] || '').startsWith(
                    '/assets/',
                  )
                    ? 'object-contain p-6'
                    : 'object-cover'
                }`}
              />
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      idx === selectedImageIdx
                        ? 'border-[#1D1B1E]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/packaging\/picture may differ/i.test(product.description) && (
              <p className="text-xs leading-relaxed text-[#5C555E]">
                Note: Product packaging/picture may differ depending on the selected power.
              </p>
            )}

            {(product.lensType === 'Natural Colour' ||
              product.lensType === 'Premium Colour' ||
              product.lensType.toLowerCase().includes('color') ||
              product.lensType.toLowerCase().includes('colour')) && (
                <EyeTryOn
                  mode="compact"
                  key={mapShadeToTryOn(activeColour)}
                  initialShade={mapShadeToTryOn(activeColour)}
                  productName={product.name}
                  productPriceInr={product.priceInr}
                />
              )}
          </div>
        </div>

        {/* Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C555E]">
              <span>{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{product.lensType}</span>
              <span aria-hidden="true">·</span>
              <span>{product.replacementSchedule}</span>
              {product.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#6E515F]">Demo Product (Admin Editable)</span>
                </>
              )}
            </div>

            <div className="mt-2 flex items-start justify-between gap-4">
              <h1 className="font-editorial text-4xl font-medium leading-tight text-[#1D1B1E] sm:text-5xl">
                {product.name}
              </h1>
              <button
                type="button"
                onClick={() => void toggleWishlist(product)}
                aria-label="Toggle wishlist"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#1D1B1E]/15 bg-white transition-colors hover:bg-[#EFEAF4]"
              >
                <Heart
                  className={`h-5 w-5 ${isSaved ? 'fill-[#8C6D7B] text-[#8C6D7B]' : 'text-[#1D1B1E]'}`}
                />
              </button>
            </div>

            {product.reviewCount > 0 && product.ratingAverage !== null && (
              <div className="mt-2 flex items-center gap-2 text-sm text-[#5C555E] tabular-nums">
                <Star className="h-4 w-4 fill-[#8C6D7B] text-[#8C6D7B]" />
                <span className="font-semibold text-[#1D1B1E]">
                  {product.ratingAverage.toFixed(1)}
                </span>
                <span>({product.reviewCount} verified reviews)</span>
              </div>
            )}

            <div className="mt-5 flex items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-semibold text-[#1D1B1E]">
                {formatInr(product.priceInr)}
              </span>
              {product.originalPriceInr > product.priceInr && (
                <>
                  <span className="text-base text-[#5C555E] line-through">
                    {formatInr(product.originalPriceInr)}
                  </span>
                  <span className="text-sm font-semibold text-[#6E515F]">
                    Save {product.discountPercent}%
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-[#5C555E]">
              Inclusive of all taxes ({product.gstRatePercent}% GST · HSN {product.hsnCode})
            </p>
          </div>

          {/* Shade & Power Selection Module */}
          <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6 space-y-5">
            {availableShades.length > 0 && (
              <div className="space-y-2.5 border-b border-[#1D1B1E]/10 pb-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-sans text-sm font-semibold text-[#1D1B1E]">
                    Select Lens Shade
                  </h2>
                  <span className="text-xs font-medium text-[#6E515F]">{activeColour}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableShades.map((shadeName) => {
                    const isActive = activeColour.toLowerCase() === shadeName.toLowerCase();
                    const hex = SHADE_SWATCH_MAP[shadeName.toLowerCase()] || '#8C6D7B';
                    return (
                      <button
                        key={shadeName}
                        type="button"
                        onClick={() => setSelectedShade(shadeName)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                          isActive
                            ? 'border-[#1D1B1E] bg-[#EFEAF4] text-[#1D1B1E]'
                            : 'border-[#1D1B1E]/15 bg-[#FAF8F5] text-[#5C555E] hover:border-[#8C6D7B] hover:text-[#1D1B1E]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: hex }}
                        />
                        {shadeName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {isSolution ? (
              <div className="rounded-xl border border-[#1D1B1E]/10 bg-[#FAF8F5] p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#5C555E]">Pack Size</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1D1B1E]">
                    {formattedRightPower}
                  </p>
                </div>
                <span className="text-xs text-[#6E515F] font-medium">No optical power required</span>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-sans text-sm font-semibold text-[#1D1B1E]">
                    {toricActive
                      ? 'Select Prescription (SPH · CYL · AXIS)'
                      : isMultifocalProduct
                        ? 'Select Prescription (SPH · ADD)'
                        : 'Select Optical Power (Sphere)'}
                  </h2>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#5C555E]">
                    <input
                      type="checkbox"
                      checked={samePowerBothEyes}
                      onChange={(e) => setSamePowerBothEyes(e.target.checked)}
                      className="h-4 w-4 rounded border-[#1D1B1E]/30 accent-[#1D1B1E]"
                    />
                    Same power for both eyes
                  </label>
                </div>

                {!isToricProduct && !isMultifocalProduct && !isSphOnly && product.supportsPower && (
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#1D1B1E]/10 bg-[#FAF8F5] px-3.5 py-2.5 text-xs text-[#464049]">
                    <span>Have astigmatism? Include CYL &amp; AXIS parameters</span>
                    <input
                      type="checkbox"
                      checked={includeAstigmatism}
                      onChange={(e) => setIncludeAstigmatism(e.target.checked)}
                      className="h-4 w-4 rounded border-[#1D1B1E]/30 accent-[#1D1B1E]"
                    />
                  </label>
                )}

              <div className="space-y-4">
                {/* Right Eye (or Both Eyes) */}
                <div className="rounded-xl border border-[#1D1B1E]/8 bg-[#FAF8F5]/70 p-3.5 space-y-3">
                  <p className="text-xs font-semibold text-[#1D1B1E]">
                    {samePowerBothEyes ? 'Both Eyes (OD / OS)' : 'Right Eye (OD)'}
                  </p>
                  <div
                    className={`grid gap-3 ${
                      toricActive
                        ? 'grid-cols-1 sm:grid-cols-3'
                        : isMultifocalProduct
                          ? 'grid-cols-1 sm:grid-cols-2'
                          : 'grid-cols-1'
                    }`}
                  >
                    <div>
                      <label
                        htmlFor="right-eye-power"
                        className="block text-[11px] font-medium text-[#5C555E]"
                      >
                        Sphere (SPH)
                      </label>
                      <select
                        id="right-eye-power"
                        value={effectiveRightPower}
                        onChange={(e) => setRightPower(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-white px-3 py-2 text-sm text-[#1D1B1E] focus:border-[#8C6D7B] focus:outline-none"
                      >
                        {visiblePowers.map((pw) => (
                          <option key={pw} value={pw}>
                            {pw}
                          </option>
                        ))}
                      </select>
                    </div>

                    {toricActive && (
                      <>
                        <div>
                          <label
                            htmlFor="right-eye-cyl"
                            className="block text-[11px] font-medium text-[#5C555E]"
                          >
                            Cylinder (CYL)
                          </label>
                          <select
                            id="right-eye-cyl"
                            value={effectiveRightCyl}
                            onChange={(e) => setRightCyl(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-white px-3 py-2 text-sm text-[#1D1B1E] tabular-nums focus:border-[#8C6D7B] focus:outline-none"
                          >
                            {availableCylOptions.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="right-eye-axis"
                            className="block text-[11px] font-medium text-[#5C555E]"
                          >
                            Axis (10°–180°)
                          </label>
                          <select
                            id="right-eye-axis"
                            value={effectiveRightAxis}
                            onChange={(e) => setRightAxis(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-white px-3 py-2 text-sm text-[#1D1B1E] tabular-nums focus:border-[#8C6D7B] focus:outline-none"
                          >
                            {availableAxisOptions.map((ax) => (
                              <option key={ax} value={ax}>
                                {ax}
                              </option>
                            ))}
                          </select>
                        </div>
                      </>
                    )}

                    {isMultifocalProduct && (
                      <div>
                        <label
                          htmlFor="right-eye-add"
                          className="block text-[11px] font-medium text-[#5C555E]"
                        >
                          Reading Addition (ADD)
                        </label>
                        <select
                          id="right-eye-add"
                          value={rightAdd}
                          onChange={(e) => setRightAdd(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-white px-3 py-2 text-sm text-[#1D1B1E] tabular-nums focus:border-[#8C6D7B] focus:outline-none"
                        >
                          {ADD_OPTIONS.map((addOpt) => (
                            <option key={addOpt} value={addOpt}>
                              {addOpt}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>

                {/* Left Eye (OS) when different powers */}
                {!samePowerBothEyes && (
                  <div className="rounded-xl border border-[#1D1B1E]/8 bg-[#FAF8F5]/70 p-3.5 space-y-3">
                    <p className="text-xs font-semibold text-[#1D1B1E]">Left Eye (OS)</p>
                    <div
                      className={`grid gap-3 ${
                        toricActive
                          ? 'grid-cols-1 sm:grid-cols-3'
                          : isMultifocalProduct
                            ? 'grid-cols-1 sm:grid-cols-2'
                            : 'grid-cols-1'
                      }`}
                    >
                      <div>
                        <label
                          htmlFor="left-eye-power"
                          className="block text-[11px] font-medium text-[#5C555E]"
                        >
                          Sphere (SPH)
                        </label>
                        <select
                          id="left-eye-power"
                          value={effectiveLeftPower}
                          onChange={(e) => setLeftPower(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-white px-3 py-2 text-sm text-[#1D1B1E] focus:border-[#8C6D7B] focus:outline-none"
                        >
                          {visiblePowers.map((pw) => (
                            <option key={pw} value={pw}>
                              {pw}
                            </option>
                          ))}
                        </select>
                      </div>

                      {toricActive && (
                        <>
                          <div>
                            <label
                              htmlFor="left-eye-cyl"
                              className="block text-[11px] font-medium text-[#5C555E]"
                            >
                              Cylinder (CYL)
                            </label>
                            <select
                              id="left-eye-cyl"
                              value={effectiveLeftCyl}
                              onChange={(e) => setLeftCyl(e.target.value)}
                              className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-white px-3 py-2 text-sm text-[#1D1B1E] tabular-nums focus:border-[#8C6D7B] focus:outline-none"
                            >
                              {availableCylOptions.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor="left-eye-axis"
                              className="block text-[11px] font-medium text-[#5C555E]"
                            >
                              Axis (10°–180°)
                            </label>
                            <select
                              id="left-eye-axis"
                              value={effectiveLeftAxis}
                              onChange={(e) => setLeftAxis(e.target.value)}
                              className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-white px-3 py-2 text-sm text-[#1D1B1E] tabular-nums focus:border-[#8C6D7B] focus:outline-none"
                            >
                              {availableAxisOptions.map((ax) => (
                                <option key={ax} value={ax}>
                                  {ax}
                                </option>
                              ))}
                            </select>
                          </div>
                        </>
                      )}

                      {isMultifocalProduct && (
                        <div>
                          <label
                            htmlFor="left-eye-add"
                            className="block text-[11px] font-medium text-[#5C555E]"
                          >
                            Reading Addition (ADD)
                          </label>
                          <select
                            id="left-eye-add"
                            value={leftAdd}
                            onChange={(e) => setLeftAdd(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-white px-3 py-2 text-sm text-[#1D1B1E] tabular-nums focus:border-[#8C6D7B] focus:outline-none"
                          >
                            {ADD_OPTIONS.map((addOpt) => (
                              <option key={addOpt} value={addOpt}>
                                {addOpt}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
            )}

            {/* Quantity */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-medium text-[#5C555E]">Quantity (Boxes / Pairs)</span>
              <div className="inline-flex items-center rounded-full border border-[#1D1B1E]/15 bg-[#FAF8F5]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-l-full hover:bg-[#EFEAF4]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stockQty || 10, q + 1))}
                  aria-label="Increase quantity"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-r-full hover:bg-[#EFEAF4]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Prescription Verification Notice */}
            {!isSolution && (
              <div className="rounded-xl bg-[#EFEAF4]/70 p-4 text-xs leading-relaxed text-[#464049]">
                <p className="flex items-center gap-1.5 font-semibold text-[#1D1B1E]">
                  <AlertTriangle className="h-4 w-4 text-[#6E515F]" />
                  Prescription &amp; Suitability Notice
                </p>
                <p className="mt-1">
                  Even non-power (0.00 Plano) cosmetic lenses are medical devices and may not suit
                  every eye. Please ensure you have a recent eye examination and base-curve fit check
                  from a qualified optometrist. Prescription confirmation is required at checkout.
                </p>
              </div>
            )}

            {/* Primary & WhatsApp CTAs */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={!product.inStock}
                onClick={handleAddToCart}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1D1B1E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#322E34] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                {product.inStock ? 'Add to Shopping Bag' : 'Out of Stock'}
              </button>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppClick}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#8C6D7B]/50 bg-[#EFEAF4] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D1B1E] transition-colors hover:bg-[#DDD4E8]"
              >
                <MessageCircle className="h-4 w-4 text-[#6E515F]" />
                WhatsApp Enquiry
              </a>
            </div>
          </div>

          {/* Product Information Tabs */}
          <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6">
            <div className="flex gap-6 border-b border-[#1D1B1E]/10">
              {(
                [
                  ['description', 'Description'],
                  ['usage', 'Usage & Care'],
                  ['safety', 'Safety Information'],
                ] as const
              ).map(([tabId, label]) => (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setActiveTab(tabId)}
                  className={`pb-3 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                    activeTab === tabId
                      ? 'border-b-2 border-[#1D1B1E] text-[#1D1B1E]'
                      : 'text-[#5C555E] hover:text-[#1D1B1E]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-5 text-sm leading-relaxed text-[#464049]">
              {activeTab === 'description' && <p>{product.description}</p>}
              {activeTab === 'usage' && <p>{product.usageInstructions}</p>}
              {activeTab === 'safety' && (
                <div className="space-y-3">
                  <p>{product.safetyInformation}</p>
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E515F]">
                    <ShieldCheck className="h-4 w-4" />
                    Batch Traceability Reference: {product.batchTraceabilityCode}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Technical Optical Specifications */}
          <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6">
            <h2 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">
              Optical Specifications
            </h2>
            <dl className="mt-4 divide-y divide-[#1D1B1E]/8 text-sm">
              {specRows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#5C555E]">{label}</dt>
                  <dd className="text-right font-medium text-[#1D1B1E] tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="mt-20 border-t border-[#1D1B1E]/10 pt-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
              Customer Feedback
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-medium text-[#1D1B1E]">
              Share Your Experience
            </h2>
            <p className="mt-2 text-sm text-[#5C555E]">
              Only genuine reviews from signed-in customers are published on SWAKEE.
            </p>

            {firebaseUser ? (
              <form onSubmit={handleReviewSubmit} className="mt-6 space-y-4">
                <div>
                  <span className="block text-xs font-medium text-[#5C555E]">Your Rating</span>
                  <div className="mt-2 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= reviewRating
                              ? 'fill-[#8C6D7B] text-[#8C6D7B]'
                              : 'text-[#DDD4E8]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="review-comment" className="block text-xs font-medium text-[#5C555E]">
                    Your Review
                  </label>
                  <textarea
                    id="review-comment"
                    required
                    minLength={10}
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Comment on comfort, natural shade finish, and hydration..."
                    className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-white p-3.5 text-sm text-[#1D1B1E] focus:border-[#8C6D7B] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="rounded-full bg-[#1D1B1E] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34] disabled:opacity-60"
                >
                  {reviewSubmitting ? 'Publishing...' : 'Publish Review'}
                </button>
              </form>
            ) : (
              <div className="mt-6 rounded-2xl border border-[#1D1B1E]/10 bg-white p-6">
                <p className="text-sm text-[#5C555E]">
                  Sign in with your Google account to submit a verified customer review for{' '}
                  <span className="font-medium text-[#1D1B1E]">{product.name}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="mt-4 rounded-full bg-[#1D1B1E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34]"
                >
                  Sign In to Review
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            {product.reviews && product.reviews.length > 0 ? (
              <div className="space-y-4">
                {product.reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-[#8C6D7B]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${i < rev.rating ? 'fill-[#8C6D7B]' : 'text-[#DDD4E8]'}`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-[#5C555E] tabular-nums">
                        {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#1D1B1E]">{rev.comment}</p>
                    <p className="mt-3 flex items-center gap-2 text-xs text-[#5C555E]">
                      <span className="font-semibold text-[#1D1B1E]">{rev.authorName}</span>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[#6E515F]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verified Buyer
                        </span>
                      )}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-10 text-center">
                <p className="font-editorial text-2xl text-[#1D1B1E]">No reviews yet</p>
                <p className="mt-2 text-sm text-[#5C555E]">
                  Be the first customer to review {product.name}.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
