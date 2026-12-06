import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Instagram,
  MessageCircle,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { EyeTryOn } from '../components/EyeTryOn';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  logWhatsAppEnquiry,
} from '../utils/whatsapp';

const COLOUR_COLLECTIONS = [
  {
    name: 'Hazel',
    subtitle: 'Warm golden-brown',
    swatch: 'from-[#8E6A3A] via-[#B48A4F] to-[#4E3B21]',
    image: '/src/assets/images/lens_hazel_editorial_1796552661437.jpg',
  },
  {
    name: 'Brown',
    subtitle: 'Soft espresso depth',
    swatch: 'from-[#5B3A24] via-[#7A5136] to-[#2F1D11]',
    image: '/src/assets/images/lens_hazel_editorial_1796552661437.jpg',
  },
  {
    name: 'Grey',
    subtitle: 'Misty alabaster pearl',
    swatch: 'from-[#8B939A] via-[#BCC3C8] to-[#3B4046]',
    image: '/src/assets/images/lens_grey_editorial_1796552662112.jpg',
  },
  {
    name: 'Blue',
    subtitle: 'Serene dusty ocean',
    swatch: 'from-[#53788D] via-[#89AEC1] to-[#2B4352]',
    image: '/src/assets/images/lens_blue_green_editorial_1796552664432.jpg',
  },
  {
    name: 'Green',
    subtitle: 'Botanical sage jade',
    swatch: 'from-[#5B7763] via-[#88A790] to-[#2F4336]',
    image: '/src/assets/images/lens_blue_green_editorial_1796552664432.jpg',
  },
  {
    name: 'Honey',
    subtitle: 'Sunlit amber glow',
    swatch: 'from-[#B8832D] via-[#DDA84F] to-[#6B4614]',
    image: '/src/assets/images/lens_honey_editorial_1796552663997.jpg',
  },
];

const WHY_SWAKEE = [
  {
    number: '01',
    title: 'Curated Lens Selection',
    description:
      'Every shade and clear optical design is selected for natural iris blending, clear technical parameters, and balanced moisture content.',
  },
  {
    number: '02',
    title: 'Authentic & Traceable',
    description:
      'Sealed sterile packaging with transparent material disclosures, base curve, diameter, and batch traceability codes.',
  },
  {
    number: '03',
    title: 'Personal WhatsApp Guidance',
    description:
      'Direct assistance on WhatsApp to confirm shade suitability, stock availability, and power selection before you place an order.',
  },
  {
    number: '04',
    title: 'Secure Shopping in India',
    description:
      'Transparent INR pricing with GST-ready invoices, UPI, cards, net banking, and Cash on Delivery checkout readiness.',
  },
  {
    number: '05',
    title: 'Reliable Pan-India Delivery',
    description:
      'Carefully packed dispatch across Indian pin codes with live order tracking from confirmation to doorstep delivery.',
  },
];

const INSTAGRAM_FRAMES = [
  {
    image: '/src/assets/images/swakee_hero_campaign_1796552660967.jpg',
    caption: 'Velvet Hazel in natural studio daylight',
  },
  {
    image: '/src/assets/images/lens_grey_editorial_1796552662112.jpg',
    caption: 'Mist Pearl Grey close-up finish',
  },
  {
    image: '/src/assets/images/swakee_packaging_still_1796552664302.jpg',
    caption: 'Minimalist lens care essentials',
  },
  {
    image: '/src/assets/images/lens_honey_editorial_1796552663997.jpg',
    caption: 'Nectar Honey Glow in afternoon light',
  },
];

export function HomePage() {
  const { settings, categories, bestSellers, recentReviews, bootstrapLoading, showToast } =
    useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [newsletterDone, setNewsletterDone] = useState(false);

  const heroHeadline = settings?.heroHeadline || 'A New Look. A New You.';
  const heroSubheading =
    settings?.heroSubheading ||
    'Discover beautiful contact lenses designed to complement your style.';
  const heroImage =
    settings?.heroImageUrl || '/src/assets/images/swakee_hero_campaign_1796552660967.jpg';

  const instagramHandle = settings?.instagramHandle || '@swakee.lenses';
  const instagramSlug = instagramHandle.replace(/^@/, '');
  const waMessage = buildGeneralWhatsAppMessage();
  const waUrl = buildWhatsAppUrl(settings?.whatsappNumber, waMessage);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail.trim(), website: honeypot }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not subscribe right now.');
      } else {
        setNewsletterDone(true);
        setNewsletterEmail('');
        showToast('Welcome to the SWAKEE newsletter.');
      }
    } catch {
      showToast('Network error. Please try again.');
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F5]">
      {/* C. HERO BANNER */}
      <section className="relative overflow-hidden bg-[#EFEAF4]">
        <div className="relative mx-auto max-w-[1440px]">
          <div className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[650px] w-full">
            <img
              src={heroImage}
              alt="SWAKEE editorial portrait featuring natural warm hazel contact lenses"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-center lg:object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FAF8F5]/95 via-[#FAF8F5]/75 to-[#FAF8F5]/15 sm:via-[#FAF8F5]/65 sm:to-transparent" />

            <div className="relative z-10 mx-auto flex min-h-[540px] sm:min-h-[600px] lg:min-h-[650px] max-w-7xl items-center px-4 py-20 sm:px-6 lg:px-8">
              <div className="max-w-xl">
                <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#6E515F]">
                  See Beautiful. Feel Confident.
                </p>
                <h1 className="mt-4 font-editorial text-5xl font-medium leading-[1.06] tracking-tight text-[#1D1B1E] sm:text-6xl lg:text-7xl">
                  {heroHeadline}
                </h1>
                <p className="mt-6 max-w-md text-base leading-relaxed text-[#464049] sm:text-lg">
                  {heroSubheading}
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-3.5">
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1D1B1E] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#322E34] whitespace-nowrap"
                  >
                    Shop Collection
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="#shop-by-colour"
                    className="inline-flex items-center gap-2 rounded-full border border-[#1D1B1E]/25 bg-[#FAF8F5]/85 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D1B1E] backdrop-blur-xs transition-colors hover:bg-white whitespace-nowrap"
                  >
                    Explore Colours
                  </a>
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5C555E]">
                  <span>INR (₹) Pricing</span>
                  <span aria-hidden="true">·</span>
                  <span>Plano, Power &amp; Toric Astigmatism</span>
                  <span aria-hidden="true">·</span>
                  <a
                    href="#virtual-try-on"
                    className="font-medium text-[#6E515F] underline-offset-4 hover:underline"
                  >
                    Virtual Eye Try-On
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. SHOP BY COLOUR */}
      <section id="shop-by-colour" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
              The Shade Atelier
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
              Shop by Colour
            </h2>
          </div>
          <Link
            to="/shop?category=coloured-lenses"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D1B1E] underline-offset-4 hover:text-[#6E515F] hover:underline whitespace-nowrap"
          >
            View all shades
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {COLOUR_COLLECTIONS.map((shade) => (
            <Link
              key={shade.name}
              to={`/shop?colour=${encodeURIComponent(shade.name)}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#1D1B1E]/10 bg-white p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F2ECE4]">
                <img
                  src={shade.image}
                  alt={`${shade.name} coloured contact lens shade`}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span
                  aria-hidden="true"
                  className={`absolute bottom-2.5 right-2.5 h-6 w-6 rounded-full bg-gradient-to-br ${shade.swatch} ring-2 ring-white shadow-sm`}
                />
              </div>
              <div className="mt-3 px-1 pb-1">
                <p className="font-editorial text-xl font-semibold text-[#1D1B1E]">{shade.name}</p>
                <p className="mt-0.5 text-xs text-[#5C555E]">{shade.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* D2. VIRTUAL EYE TRY-ON STUDIO */}
      <div id="virtual-try-on">
        <EyeTryOn mode="full" />
      </div>

      {/* E. BEST SELLERS */}
      <section className="border-y border-[#1D1B1E]/8 bg-[#F2ECE4]/55 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
                Most Requested
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
                Best Sellers
              </h2>
            </div>
            <Link
              to="/shop?bestSeller=true"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D1B1E] underline-offset-4 hover:text-[#6E515F] hover:underline whitespace-nowrap"
            >
              Shop all best sellers
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {bootstrapLoading ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-2xl border border-[#1D1B1E]/8 bg-white/70"
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* F. SHOP BY CATEGORY */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
            Tailored to Your Routine
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
            Shop by Category
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(categories.length > 0
            ? categories
            : [
                {
                  id: 1,
                  name: 'Natural Colour Lenses',
                  slug: 'natural-colour-lenses',
                  description: 'Soft iris-blending everyday shades.',
                  sortOrder: 1,
                  isActive: true,
                },
                {
                  id: 2,
                  name: 'Premium Colour Lenses',
                  slug: 'premium-colour-lenses',
                  description: 'Multi-tone expressive editorial shades.',
                  sortOrder: 2,
                  isActive: true,
                },
                {
                  id: 3,
                  name: 'Transparent Power Lenses',
                  slug: 'transparent-power-lenses',
                  description: 'Crystal-clear optical correction.',
                  sortOrder: 3,
                  isActive: true,
                },
                {
                  id: 4,
                  name: 'Daily Wear Lenses',
                  slug: 'daily-wear-lenses',
                  description: 'Fresh sterile single-day pairs.',
                  sortOrder: 4,
                  isActive: true,
                },
                {
                  id: 5,
                  name: 'Monthly Wear Lenses',
                  slug: 'monthly-wear-lenses',
                  description: 'Breathable 30-day wear lenses.',
                  sortOrder: 5,
                  isActive: true,
                },
              ]
          ).map((cat, idx) => (
            <Link
              key={cat.slug}
              to={`/shop?category=${encodeURIComponent(cat.slug)}`}
              className="group flex flex-col justify-between rounded-2xl border border-[#1D1B1E]/10 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8C6D7B]/50 hover:bg-[#EFEAF4]/35"
            >
              <div>
                <span className="font-mono text-xs text-[#6E515F]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-4 font-editorial text-2xl font-semibold leading-snug text-[#1D1B1E]">
                  {cat.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5C555E]">{cat.description}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#1D1B1E] group-hover:text-[#6E515F]">
                Explore
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* G. WHY CHOOSE SWAKEE? */}
      <section className="border-y border-[#1D1B1E]/8 bg-[#EFEAF4]/65 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
                  The SWAKEE Standard
                </p>
                <h2 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
                  Why Choose SWAKEE?
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#5C555E]">
                  Contact lenses sit directly on your eye. We prioritise transparent optical
                  specifications, guided WhatsApp support, and responsible prescription verification
                  over exaggerated claims.
                </p>
              </div>

              <div className="mt-8 overflow-hidden rounded-2xl bg-[#F2ECE4]">
                <img
                  src="/src/assets/images/swakee_packaging_still_1796552664302.jpg"
                  alt="SWAKEE minimalist contact lens packaging and hydrogel lens on travertine stone"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-64 w-full object-cover lg:h-72"
                />
              </div>
            </div>

            <div className="divide-y divide-[#1D1B1E]/10 lg:col-span-7">
              {WHY_SWAKEE.map((pillar) => (
                <div
                  key={pillar.number}
                  className="flex flex-col gap-2 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-8"
                >
                  <span className="font-mono text-xs text-[#6E515F] shrink-0">
                    {pillar.number}.
                  </span>
                  <div>
                    <h3 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5C555E]">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}

              <div className="pt-6 flex flex-wrap items-center gap-4">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    void logWhatsAppEnquiry({
                      source: 'whatsapp_floating',
                      message: waMessage,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-[#1D1B1E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#322E34]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Consult on WhatsApp
                </a>
                <div className="flex items-center gap-4 text-xs text-[#5C555E]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#6E515F]" />
                    Prescription verification
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-[#6E515F]" />
                    Tracked India delivery
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* H. CUSTOMER REVIEWS (GENUINE ONLY — NEVER FABRICATED) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
              Verified Voices
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
              Customer Reviews
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-sm font-medium text-[#5C555E] underline-offset-4 hover:text-[#1D1B1E] hover:underline"
          >
            Select a lens to write a review
          </Link>
        </div>

        {recentReviews.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {recentReviews.map((rev) => (
              <article
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-[#1D1B1E]/10 bg-white p-6"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#8C6D7B]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < rev.rating ? 'fill-[#8C6D7B]' : 'text-[#DDD4E8]'}`}
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#1D1B1E]">“{rev.comment}”</p>
                </div>
                <div className="mt-6 border-t border-[#1D1B1E]/8 pt-4 text-xs text-[#5C555E]">
                  <p className="font-semibold text-[#1D1B1E]">{rev.authorName}</p>
                  <div className="mt-1 flex items-center gap-2">
                    {rev.productSlug && (
                      <Link
                        to={`/product/${rev.productSlug}`}
                        className="underline-offset-2 hover:underline"
                      >
                        {rev.productName}
                      </Link>
                    )}
                    {rev.verifiedPurchase && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-[#6E515F]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verified Buyer
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-[#1D1B1E]/10 bg-white px-8 py-12 text-center">
            <p className="font-editorial text-2xl text-[#1D1B1E]">
              Authentic Customer Reviews Appear Here
            </p>
            <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-[#5C555E]">
              SWAKEE publishes only genuine feedback submitted by real customers — never fabricated
              testimonials. Visit any product page and sign in to share your experience.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#1D1B1E]/20 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D1B1E] transition-colors hover:bg-[#EFEAF4]"
            >
              Browse Catalogue
            </Link>
          </div>
        )}
      </section>

      {/* I. INSTAGRAM GALLERY */}
      <section className="border-t border-[#1D1B1E]/8 bg-[#F2ECE4]/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
                Community Lookbook
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
                Follow {instagramHandle}
              </h2>
            </div>
            <a
              href={`https://instagram.com/${encodeURIComponent(instagramSlug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#1D1B1E] underline-offset-4 hover:text-[#6E515F] hover:underline whitespace-nowrap"
            >
              <Instagram className="h-4 w-4" />
              Open Instagram
            </a>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {INSTAGRAM_FRAMES.map((frame, i) => (
              <a
                key={i}
                href={`https://instagram.com/${encodeURIComponent(instagramSlug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-2xl bg-[#EFEAF4]"
              >
                <img
                  src={frame.image}
                  alt={frame.caption}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-[#1D1B1E]/70 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <p className="text-xs text-[#FAF8F5]">{frame.caption}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* J. NEWSLETTER SUBSCRIPTION */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#EFEAF4] px-6 py-14 text-center sm:px-12">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#6E515F]">
            The SWAKEE Journal
          </p>
          <h2 className="mx-auto mt-3 max-w-xl font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
            Receive New Shade Launches &amp; Care Guides
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-[#5C555E]">
            Occasional updates on new arrivals, seasonal offers across India, and optical eye-care
            essentials.
          </p>

          {newsletterDone ? (
            <p className="mt-8 text-sm font-medium text-[#1D1B1E]">
              Thank you for subscribing to SWAKEE updates.
            </p>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              {/* Hidden honeypot input for spam protection */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                aria-hidden="true"
                className="hidden"
              />
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-full border border-[#1D1B1E]/15 bg-white px-5 py-3 text-sm text-[#1D1B1E] placeholder:text-[#5C555E]/70 focus:border-[#8C6D7B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={newsletterSubmitting}
                className="rounded-full bg-[#1D1B1E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#322E34] disabled:opacity-60 whitespace-nowrap"
              >
                {newsletterSubmitting ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
