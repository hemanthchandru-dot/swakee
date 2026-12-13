import type { CartItem } from '../types/store';

export const WHATSAPP_PLACEHOLDER = '91XXXXXXXXXX';

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getEffectiveWhatsAppNumber(configured?: string | null): {
  number: string;
  isConfigured: boolean;
} {
  const digits = (configured || '').replace(/\D/g, '');
  if (digits.length >= 10) {
    return { number: digits, isConfigured: true };
  }
  return { number: WHATSAPP_PLACEHOLDER, isConfigured: false };
}

export function formatIndianPhone(configured?: string | null): string | null {
  const digits = (configured || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  if (digits.length > 0) {
    return `+${digits}`;
  }
  return null;
}

export function buildProductWhatsAppMessage(params: {
  productName: string;
  colour: string;
  power: string;
  quantity: number;
  priceInr: number;
}): string {
  return `Hello SWAKEE Team!

I am interested in the following product:

Product: ${params.productName}
Colour: ${params.colour}
Power: ${params.power}
Quantity: ${params.quantity}
Price: ${formatInr(params.priceInr)}

Please share availability, offers and delivery details.

Thank you.`;
}

export function buildCartWhatsAppMessage(params: {
  items: CartItem[];
  subtotalInr: number;
  promoCode?: string;
  promoDiscountInr?: number;
  deliveryChargeInr: number;
  totalInr: number;
}): string {
  const lines = params.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.colour})\n   Power: R ${item.rightEyePower} / L ${item.leftEyePower} | Qty: ${item.quantity} | Price: ${formatInr(item.unitPriceInr * item.quantity)}`,
    )
    .join('\n');

  const promoLine =
    params.promoDiscountInr && params.promoDiscountInr > 0
      ? `\nOffer (${params.promoCode || 'SWAKEE10'}): -${formatInr(params.promoDiscountInr)}`
      : '';

  return `Hello SWAKEE Team!

I would like to enquire about my shopping bag:

${lines}

Subtotal: ${formatInr(params.subtotalInr)}${promoLine}
Delivery: ${params.deliveryChargeInr === 0 ? 'Complimentary' : formatInr(params.deliveryChargeInr)}
Estimated Total: ${formatInr(params.totalInr)}

Please share availability, offers and delivery details.

Thank you.`;
}

export function buildGeneralWhatsAppMessage(): string {
  return `Hello SWAKEE Team!

I need guidance choosing contact lenses (colour, power, and delivery details in India).

Thank you.`;
}

export function buildWhatsAppUrl(whatsappNumber: string | undefined | null, message: string): string {
  const { number } = getEffectiveWhatsAppNumber(whatsappNumber);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export async function logWhatsAppEnquiry(payload: {
  source: 'whatsapp_product' | 'whatsapp_cart' | 'whatsapp_floating';
  productId?: number;
  productName?: string;
  colour?: string;
  power?: string;
  quantity?: number;
  estimatedPriceInr?: number;
  message: string;
}): Promise<void> {
  try {
    await fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking analytics log so WhatsApp launch always works
  }
}
