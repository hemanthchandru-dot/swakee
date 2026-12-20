import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Star } from 'lucide-react';
import type { Product } from '../types/store';
import { useStore } from '../context/StoreContext';
import {
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatInr,
  logWhatsAppEnquiry,
} from '../utils/whatsapp';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { settings, wishlistIds, toggleWishlist } = useStore();
  const [imgError, setImgError] = useState(false);

  const isSaved = wishlistIds.has(product.id);
  const primaryImage = product.images[0] || '';
  const defaultPower = product.availablePowers[0] || '0.00 (Plano)';

  const waMessage = buildProductWhatsAppMessage({
    productName: product.name,
    colour: product.colour,
    power: defaultPower,
    quantity: 1,
    priceInr: product.priceInr,
  });
  const waUrl = buildWhatsAppUrl(settings?.whatsappNumber, waMessage);

  const handleWhatsAppClick = () => {
    void logWhatsAppEnquiry({
      source: 'whatsapp_product',
      productId: product.id,
      productName: product.name,
      colour: product.colour,
      power: defaultPower,
      quantity: 1,
      estimatedPriceInr: product.priceInr,
      message: waMessage,
    });
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#1D1B1E]/10 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden ${
          primaryImage.startsWith('/assets/') ? 'bg-white' : 'bg-[#F2ECE4]'
        }`}
      >
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          {!imgError && primaryImage ? (
            <img
              src={primaryImage}
              alt={`${product.name} ${product.colour} contact lenses by ${product.brand}`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgError(true)}
              className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
                primaryImage.startsWith('/assets/')
                  ? 'object-contain p-3'
                  : 'object-cover'
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EFEAF4] to-[#F2ECE4] p-6 text-center">
              <span className="font-editorial text-xl text-[#1D1B1E]">{product.name}</span>
              <span className="mt-1 text-xs text-[#5C555E]">{product.colour}</span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => void toggleWishlist(product)}
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1D1B1E] backdrop-blur-sm transition-colors hover:bg-white"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              isSaved ? 'fill-[#8C6D7B] text-[#8C6D7B]' : 'text-[#1D1B1E]'
            }`}
          />
        </button>

        {!product.inStock && (
          <div className="absolute inset-x-0 bottom-0 bg-[#1D1B1E]/80 py-1.5 text-center text-xs font-medium text-[#FAF8F5]">
            Currently Out of Stock
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {/* Unboxed quiet metadata line */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#5C555E]">
          <span>{product.colour}</span>
          <span aria-hidden="true">·</span>
          <span>{product.replacementSchedule}</span>
          {(product.lensType === 'Toric Astigmatism' ||
            product.categorySlug === 'toric-astigmatism-lenses') && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#6E515F]">Toric Lens</span>
            </>
          )}
          {product.isDemo && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#6E515F]">Demo Product</span>
            </>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-2 font-editorial text-xl font-semibold leading-snug text-[#1D1B1E] transition-colors hover:text-[#6E515F]"
        >
          {product.name}
        </Link>

        {/* Genuine review rating ONLY when real reviews exist */}
        {product.reviewCount > 0 && product.ratingAverage !== null && (
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#5C555E] tabular-nums">
            <Star className="h-3.5 w-3.5 fill-[#8C6D7B] text-[#8C6D7B]" />
            <span className="font-medium text-[#1D1B1E]">{product.ratingAverage.toFixed(1)}</span>
            <span>({product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'})</span>
          </div>
        )}

        {/* Pricing */}
        <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
          <span className="text-base font-semibold text-[#1D1B1E]">
            {formatInr(product.priceInr)}
          </span>
          {product.originalPriceInr > product.priceInr && (
            <>
              <span className="text-xs text-[#5C555E] line-through">
                {formatInr(product.originalPriceInr)}
              </span>
              <span className="text-xs font-medium text-[#6E515F]">
                {product.discountPercent}% off
              </span>
            </>
          )}
        </div>

        {/* Actions */}
        <div className="mt-5 flex items-center gap-2.5 pt-1">
          <Link
            to={`/product/${product.slug}`}
            className="flex-1 rounded-full bg-[#1D1B1E] px-4 py-2.5 text-center text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-[#322E34] whitespace-nowrap"
          >
            View Details
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleWhatsAppClick}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#8C6D7B]/40 bg-[#EFEAF4]/60 px-3.5 py-2.5 text-xs font-medium text-[#1D1B1E] transition-colors hover:bg-[#EFEAF4] whitespace-nowrap"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#6E515F]" />
            WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
