import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  logWhatsAppEnquiry,
} from '../utils/whatsapp';

export function FloatingWhatsApp() {
  const { settings } = useStore();
  const message = buildGeneralWhatsAppMessage();
  const waUrl = buildWhatsAppUrl(settings?.whatsappNumber, message);

  const handleClick = () => {
    void logWhatsAppEnquiry({
      source: 'whatsapp_floating',
      message,
    });
  };

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      aria-label="Enquire with SWAKEE on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex h-12 items-center gap-2.5 rounded-full bg-[#1D1B1E] px-4 text-sm font-medium text-[#FAF8F5] shadow-lg ring-1 ring-white/15 transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#2F2A31] sm:px-5"
    >
      <MessageCircle className="h-5 w-5 text-[#DDD4E8]" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Enquiry</span>
    </a>
  );
}
