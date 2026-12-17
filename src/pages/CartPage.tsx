import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildCartWhatsAppMessage,
  buildWhatsAppUrl,
  formatInr,
  logWhatsAppEnquiry,
} from '../utils/whatsapp';

export function CartPage() {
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
    updateCartQty,
    removeFromCart,
    showToast,
  } = useStore();

  const [promoInput, setPromoInput] = useState(promoCode);
  const discountedSubtotal = Math.max(0, cartSubtotal - promoDiscountInr);
  const gstEmbedded = Math.round((discountedSubtotal * 12) / 112);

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

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-[#8C6D7B]/70" />
        <h1 className="mt-5 font-editorial text-4xl font-medium text-[#1D1B1E]">
          Your Shopping Bag is Empty
        </h1>
        <p className="mt-3 text-sm text-[#5C555E]">
          Browse SWAKEE natural colour lenses, premium shades, or transparent power lenses.
        </p>
        <Link
          to="/shop"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#1D1B1E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34]"
        >
          Shop Collection
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#1D1B1E]/10 pb-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
          Shopping Bag
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
          Review Your Selection
        </h1>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 divide-y divide-[#1D1B1E]/10 rounded-2xl border border-[#1D1B1E]/10 bg-white px-6">
          {cart.map((item) => (
            <div key={item.key} className="flex flex-col gap-5 py-6 sm:flex-row">
              <img
                src={item.image}
                alt={item.name}
                referrerPolicy="no-referrer"
                className="h-28 w-32 shrink-0 rounded-xl bg-[#F2ECE4] object-cover"
              />
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link
                      to={`/product/${item.slug}`}
                      className="font-editorial text-2xl font-semibold text-[#1D1B1E] hover:text-[#6E515F]"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-xs text-[#5C555E]">
                      {item.colour} · {item.replacementSchedule}
                    </p>
                    <p className="mt-1 text-xs text-[#1D1B1E]">
                      {item.lensType === 'Lens Care Solution' ? (
                        <>
                          Pack Size: <span className="font-medium">{item.rightEyePower}</span>
                        </>
                      ) : (
                        <>
                          Right Eye (OD): <span className="font-medium">{item.rightEyePower}</span> ·
                          Left Eye (OS): <span className="font-medium">{item.leftEyePower}</span>
                        </>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    aria-label={`Remove ${item.name}`}
                    className="p-1.5 text-[#5C555E] hover:text-[#1D1B1E]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-[#1D1B1E]/15 bg-[#FAF8F5]">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.key, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-l-full hover:bg-[#EFEAF4]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.key, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-r-full hover:bg-[#EFEAF4]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right tabular-nums">
                    <p className="text-base font-semibold text-[#1D1B1E]">
                      {formatInr(item.unitPriceInr * item.quantity)}
                    </p>
                    {item.originalPriceInr > item.unitPriceInr && (
                      <p className="text-xs text-[#5C555E] line-through">
                        {formatInr(item.originalPriceInr * item.quantity)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6 space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">Order Summary</h2>

            {/* Promo Code Control */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = promoInput.trim().toUpperCase();
                if (!cleaned) {
                  setPromoCode('');
                  return;
                }
                if (cleaned === 'SWAKEE10') {
                  setPromoCode('SWAKEE10');
                  showToast('SWAKEE10 applied for 10% off.');
                } else {
                  showToast('Try code SWAKEE10 for 10% off your order.');
                }
              }}
              className="flex items-center gap-2 rounded-xl border border-[#1D1B1E]/10 bg-[#FAF8F5] p-2"
            >
              <Tag className="ml-2 h-4 w-4 shrink-0 text-[#6E515F]" />
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="Promo code (SWAKEE10)"
                className="flex-1 bg-transparent px-1 py-1 text-xs font-medium uppercase tracking-wider text-[#1D1B1E] focus:outline-none"
              />
              {promoDiscountInr > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setPromoCode('');
                    setPromoInput('');
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#5C555E] hover:bg-white hover:text-[#1D1B1E]"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="submit"
                  className="rounded-lg bg-[#1D1B1E] px-3 py-1.5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#322E34]"
                >
                  Apply
                </button>
              )}
            </form>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between text-[#5C555E]">
                <dt>Subtotal</dt>
                <dd className="font-medium text-[#1D1B1E] tabular-nums">
                  {formatInr(cartSubtotal)}
                </dd>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-[#6E515F]">
                  <dt>Discount on MRP</dt>
                  <dd className="font-medium tabular-nums">− {formatInr(cartDiscount)}</dd>
                </div>
              )}
              {promoDiscountInr > 0 && (
                <div className="flex justify-between text-[#6E515F]">
                  <dt>Offer (SWAKEE10 · 10% Off)</dt>
                  <dd className="font-semibold tabular-nums">− {formatInr(promoDiscountInr)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#5C555E]">
                <dt>Delivery Charges (India)</dt>
                <dd className="font-medium text-[#1D1B1E] tabular-nums">
                  {deliveryCharge === 0 ? 'Complimentary' : formatInr(deliveryCharge)}
                </dd>
              </div>
              <div className="flex justify-between text-xs text-[#5C555E]">
                <dt>Included GST (12% · HSN 90013000)</dt>
                <dd className="tabular-nums">{formatInr(gstEmbedded)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#1D1B1E]/10 pt-4 text-lg font-semibold text-[#1D1B1E]">
                <dt>Final Total</dt>
                <dd className="tabular-nums">{formatInr(cartTotal)}</dd>
              </div>
            </dl>

            <div className="space-y-3 pt-2">
              <Link
                to="/checkout"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1D1B1E] py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#322E34]"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCartWhatsApp}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#8C6D7B]/50 bg-[#EFEAF4] py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D1B1E] transition-colors hover:bg-[#DDD4E8]"
              >
                <MessageCircle className="h-4 w-4 text-[#6E515F]" />
                Enquire on WhatsApp
              </a>
            </div>

            <p className="text-xs leading-relaxed text-[#5C555E]">
              Prefer not to pay online right now? Use <strong>Enquire on WhatsApp</strong> to
              confirm shade availability, offers, and delivery directly with our team.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
