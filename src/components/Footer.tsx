import { Link } from 'react-router-dom';
import { Instagram, Mail, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  formatIndianPhone,
  getEffectiveWhatsAppNumber,
  logWhatsAppEnquiry,
} from '../utils/whatsapp';

export function Footer() {
  const { settings } = useStore();
  const waMessage = buildGeneralWhatsAppMessage();
  const waUrl = buildWhatsAppUrl(settings?.whatsappNumber, waMessage);
  const { number: waDigits, isConfigured } = getEffectiveWhatsAppNumber(settings?.whatsappNumber);
  const formattedPhone = isConfigured ? formatIndianPhone(waDigits) : null;

  const handleFooterWhatsApp = () => {
    void logWhatsAppEnquiry({
      source: 'whatsapp_floating',
      message: waMessage,
    });
  };

  const instagramSlug = (settings?.instagramHandle || '@swakee.lenses').replace(/^@/, '');

  return (
    <footer className="border-t border-[#1D1B1E]/10 bg-[#1D1B1E] text-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link
              to="/"
              className="font-editorial text-3xl font-semibold tracking-[0.22em] text-[#FAF8F5]"
            >
              SWAKEE
            </Link>
            <p className="text-sm text-[#FAF8F5]/75">See Beautiful. Feel Confident.</p>
            <p className="text-xs leading-relaxed text-[#FAF8F5]/60">
              Curated coloured and transparent power contact lenses for India. Contact lenses are
              medical devices — please consult a licensed optometrist before wearing cosmetic or
              prescription lenses.
            </p>
            <p className="text-xs text-[#FAF8F5]/50">
              Currency: INR (₹) · GST-ready invoicing · HSN 90013000
            </p>
          </div>

          {/* Shop Column */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#DDD4E8]">
              Collections
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#FAF8F5]/75">
              <li>
                <Link to="/shop" className="transition-colors hover:text-white">
                  Shop All Lenses
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=natural-colour-lenses"
                  className="transition-colors hover:text-white"
                >
                  Natural Colour Lenses
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=premium-colour-lenses"
                  className="transition-colors hover:text-white"
                >
                  Premium Colour Lenses
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=transparent-power-lenses"
                  className="transition-colors hover:text-white"
                >
                  Transparent Power Lenses
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=daily-wear-lenses"
                  className="transition-colors hover:text-white"
                >
                  Daily &amp; Monthly Lenses
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies Column */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#DDD4E8]">
              Care &amp; Policies
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#FAF8F5]/75">
              <li>
                <Link to="/about" className="transition-colors hover:text-white">
                  About SWAKEE
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="transition-colors hover:text-white">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/policies/shipping" className="transition-colors hover:text-white">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/returns" className="transition-colors hover:text-white">
                  Return Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/privacy" className="transition-colors hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/terms" className="transition-colors hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Support Column */}
          <div className="space-y-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#DDD4E8]">
              Concierge &amp; Social
            </h3>
            <p className="text-sm text-[#FAF8F5]/75">
              Unsure about a shade or lens power? Reach our optical support desk directly.
            </p>
            <div className="flex flex-col gap-3 pt-1">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleFooterWhatsApp}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#EFEAF4] px-4 py-2.5 text-sm font-medium text-[#1D1B1E] transition-colors hover:bg-white whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 text-[#6E515F]" />
                WhatsApp Support
              </a>
              {formattedPhone && (
                <a
                  href={`tel:+${waDigits}`}
                  className="inline-flex items-center gap-2 text-sm text-[#FAF8F5]/85 transition-colors hover:text-white tabular-nums"
                >
                  <Phone className="h-4 w-4 text-[#DDD4E8]" />
                  {formattedPhone}
                </a>
              )}
              {!isConfigured && (
                <p className="text-[11px] text-[#FAF8F5]/55">
                  Using placeholder WhatsApp link until store owner sets their number in Admin.
                </p>
              )}
              <a
                href={`https://instagram.com/${encodeURIComponent(instagramSlug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-[#FAF8F5]/80 transition-colors hover:text-white"
              >
                <Instagram className="h-4 w-4 text-[#DDD4E8]" />
                {settings?.instagramHandle || '@swakee.lenses'}
              </a>
              <a
                href={`mailto:${settings?.supportEmail || 'care@swakee.in'}`}
                className="inline-flex items-center gap-2 text-sm text-[#FAF8F5]/80 transition-colors hover:text-white"
              >
                <Mail className="h-4 w-4 text-[#DDD4E8]" />
                {settings?.supportEmail || 'care@swakee.in'}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#FAF8F5]/10 pt-8 text-xs text-[#FAF8F5]/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SWAKEE. All rights reserved. India.</p>
          <p>GSTIN: {settings?.gstin || 'To be configured in Admin Settings'}</p>
        </div>
      </div>
    </footer>
  );
}
