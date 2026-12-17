import { Link } from 'react-router-dom';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildCartWhatsAppMessage,
  buildWhatsAppUrl,
  formatInr,
  logWhatsAppEnquiry,
} from '../utils/whatsapp';

export function CartDrawer() {
  const {
    settings,
    cart,
    cartSubtotal,
    cartDiscount,
    promoCode,
    setPromoCode,
    promoDiscountInr,
    deliveryCharge,
    cartTotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeFromCart,
  } = useStore();

  if (!cartDrawerOpen) return null;

  const discountedSubtotal = Math.max(0, cartSubtotal - promoDiscountInr);
  const freeThreshold = settings?.freeDeliveryThresholdInr ?? 2000;
  const remainingForFree = Math.max(0, freeThreshold - discountedSubtotal);

  const waMessage = buildCartWhatsAppMessage({
    items: cart,
    subtotalInr: cartSubtotal,
    promoCode: promoDiscountInr > 0 ? promoCode.toUpperCase() : undefined,
    promoDiscountInr,
    deliveryChargeInr: deliveryCharge,
    totalInr: cartTotal,
  });
  const waUrl = buildWhatsAppUrl(settings?.whatsappNumber, waMessage);

  const handleCartWhatsApp = () => {
    void logWhatsAppEnquiry({
      source: 'whatsapp_cart',
      productName: cart.map((i) => i.name).join(', '),
      quantity: cart.reduce((s, i) => s + i.quantity, 0),
      estimatedPriceInr: cartTotal,
      message: waMessage,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <div
        className="fixed inset-0 bg-[#1D1B1E]/45 backdrop-blur-xs"
        onClick={() => setCartDrawerOpen(false)}
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF8F5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1D1B1E]/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#6E515F]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">Your Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close shopping bag"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5C555E] transition-colors hover:bg-[#EFEAF4] hover:text-[#1D1B1E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ShoppingBag className="h-10 w-10 text-[#8C6D7B]/60" />
            <p className="mt-4 font-editorial text-2xl text-[#1D1B1E]">Your bag is empty</p>
            <p className="mt-2 text-sm text-[#5C555E]">
              Explore SWAKEE natural colour lenses or clear power lenses to get started.
            </p>
            <Link
              to="/shop"
              onClick={() => setCartDrawerOpen(false)}
              className="mt-6 rounded-full bg-[#1D1B1E] px-6 py-2.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#322E34]"
            >
              Shop Collection
            </Link>
          </div>
        ) : (
          <>
            {remainingForFree > 0 ? (
              <div className="bg-[#EFEAF4] px-6 py-2.5 text-xs text-[#1D1B1E]">
                Add <span className="font-semibold tabular-nums">{formatInr(remainingForFree)}</span> more for complimentary delivery across India.
              </div>
            ) : (
              <div className="bg-[#EFEAF4] px-6 py-2.5 text-xs font-medium text-[#1D1B1E]">
                You have unlocked complimentary shipping across India.
              </div>
            )}

            <div className="flex-1 divide-y divide-[#1D1B1E]/10 overflow-y-auto px-6">
              {cart.map((item) => (
                <div key={item.key} className="flex gap-4 py-5">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 shrink-0 rounded-xl bg-[#F2ECE4] object-cover"
                  />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setCartDrawerOpen(false)}
                        className="font-editorial text-lg font-semibold leading-tight text-[#1D1B1E] hover:text-[#6E515F]"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1 text-[#5C555E] hover:text-[#1D1B1E]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-[#5C555E]">
                      {item.lensType === 'Lens Care Solution'
                        ? `${item.colour} · ${item.rightEyePower}`
                        : `${item.colour} · R: ${item.rightEyePower} / L: ${item.leftEyePower}`}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#1D1B1E]/15 bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="inline-flex h-8 w-8 items-center justify-center text-[#1D1B1E] hover:bg-[#EFEAF4] rounded-l-full"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="inline-flex h-8 w-8 items-center justify-center text-[#1D1B1E] hover:bg-[#EFEAF4] rounded-r-full"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#1D1B1E] tabular-nums">
                        {formatInr(item.unitPriceInr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#1D1B1E]/10 bg-white px-6 py-5 space-y-4">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#5C555E]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#1D1B1E]">{formatInr(cartSubtotal)}</span>
                </div>
                {cartDiscount > 0 && (
                  <div className="flex justify-between text-[#6E515F]">
                    <span>Savings on MRP</span>
                    <span className="tabular-nums">− {formatInr(cartDiscount)}</span>
                  </div>
                )}
                {promoDiscountInr > 0 ? (
                  <div className="flex items-center justify-between text-[#6E515F]">
                    <span className="flex items-center gap-2">
                      <span>Offer (SWAKEE10 · 10% off)</span>
                      <button
                        type="button"
                        onClick={() => setPromoCode('')}
                        className="text-[11px] underline hover:text-[#1D1B1E]"
                      >
                        Remove
                      </button>
                    </span>
                    <span className="font-medium tabular-nums">− {formatInr(promoDiscountInr)}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs text-[#5C555E]">
                    <span>Have SWAKEE10 offer?</span>
                    <button
                      type="button"
                      onClick={() => setPromoCode('SWAKEE10')}
                      className="font-semibold text-[#6E515F] underline underline-offset-2 hover:text-[#1D1B1E]"
                    >
                      Apply 10% Off
                    </button>
                  </div>
                )}
                <div className="flex justify-between text-[#5C555E]">
                  <span>Delivery (India)</span>
                  <span className="tabular-nums text-[#1D1B1E]">
                    {deliveryCharge === 0 ? 'Complimentary' : formatInr(deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#1D1B1E]/10 pt-2.5 text-base font-semibold text-[#1D1B1E]">
                  <span>Total (incl. GST)</span>
                  <span className="tabular-nums">{formatInr(cartTotal)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <Link
                  to="/checkout"
                  onClick={() => setCartDrawerOpen(false)}
                  className="w-full rounded-full bg-[#1D1B1E] py-3 text-center text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#322E34]"
                >
                  Proceed to Checkout
                </Link>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleCartWhatsApp}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#8C6D7B]/50 bg-[#EFEAF4] py-3 text-sm font-medium text-[#1D1B1E] transition-colors hover:bg-[#DDD4E8]"
                >
                  <MessageCircle className="h-4 w-4 text-[#6E515F]" />
                  Enquire on WhatsApp
                </a>
                <Link
                  to="/cart"
                  onClick={() => setCartDrawerOpen(false)}
                  className="text-center text-xs font-medium text-[#5C555E] underline-offset-4 hover:text-[#1D1B1E] hover:underline"
                >
                  View Full Bag Summary
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
