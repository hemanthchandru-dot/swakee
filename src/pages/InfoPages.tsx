import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Instagram, Mail, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  formatIndianPhone,
  getEffectiveWhatsAppNumber,
  logWhatsAppEnquiry,
} from '../utils/whatsapp';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#6E515F]">
            About SWAKEE
          </p>
          <h1 className="mt-3 font-editorial text-5xl font-medium leading-tight text-[#1D1B1E]">
            See Beautiful. Feel Confident.
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-[#464049]">
            SWAKEE was conceived as a modern contact lens house for India — uniting subtle,
            natural iris aesthetics with optical clarity and approachable personal guidance. Whether
            you are selecting a warm hazel shade for an evening celebration or clear daily power
            lenses for everyday comfort, our focus is understated elegance and honest product
            information.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[#464049]">
            Every lens listed in the SWAKEE catalogue clearly discloses its material, water
            content, base curve, diameter, replacement schedule, and batch traceability reference.
            Because contact lenses are medical devices, we encourage every wearer to verify their
            prescription and fit with a qualified optometrist.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="rounded-full bg-[#1D1B1E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34]"
            >
              Explore Collection
            </Link>
            <Link
              to="/contact"
              className="rounded-full border border-[#1D1B1E]/20 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D1B1E] hover:bg-[#EFEAF4]"
            >
              Contact Our Team
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <img
            src="/src/assets/images/swakee_packaging_still_1796552664302.jpg"
            alt="SWAKEE luxury contact lens case and lens on travertine stone"
            referrerPolicy="no-referrer"
            className="w-full rounded-3xl object-cover shadow-sm"
          />
        </div>
      </div>

      <div className="mt-16 rounded-2xl border border-[#1D1B1E]/10 bg-white p-8">
        <div className="flex items-center gap-2 text-[#6E515F]">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">
            Responsible Optical Care in India
          </h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#5C555E]">
          SWAKEE operates with clear consumer protection disclosures, GST-compliant invoicing
          (HSN 90013000), and sealed sterile packaging standards. Cosmetic contact lenses without
          power (0.00 Plano) still sit directly on the cornea and are not suitable for every
          wearer — always follow wearing schedules, hygiene protocols, and professional optometry
          advice.
        </p>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { settings, showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const waMessage = buildGeneralWhatsAppMessage();
  const waUrl = buildWhatsAppUrl(settings?.whatsappNumber, waMessage);
  const { number: waDigits, isConfigured } = getEffectiveWhatsAppNumber(settings?.whatsappNumber);
  const formattedPhone = isConfigured ? formatIndianPhone(waDigits) : null;
  const instagramHandle = settings?.instagramHandle || '@swakee.lenses';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          website: honeypot,
          source: 'contact_form',
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not send message.');
      } else {
        setSubmitted(true);
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
        showToast('Enquiry sent to the SWAKEE team.');
      }
    } catch {
      showToast('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
          Customer Concierge
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
          Contact SWAKEE
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5C555E]">
          Need assistance choosing a natural shade, verifying prescription power availability, or
          checking pan-India delivery timelines? Message us directly on WhatsApp or write below.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-[#EFEAF4] p-7">
            <MessageCircle className="h-6 w-6 text-[#6E515F]" />
            <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#1D1B1E]">
              WhatsApp Enquiry Desk
            </h2>
            <p className="mt-2 text-sm text-[#464049]">
              Our fastest channel for shade guidance, current stock checks, bulk orders, and
              prescription questions.
            </p>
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
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1D1B1E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34]"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
            {!isConfigured && (
              <p className="mt-3 text-xs text-[#5C555E]">
                Temporary placeholder number active until configured by the store admin.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-7 space-y-4 text-sm">
            {formattedPhone && (
              <a
                href={`tel:+${waDigits}`}
                className="flex items-center gap-3 text-[#1D1B1E] hover:text-[#6E515F] tabular-nums"
              >
                <Phone className="h-4 w-4 text-[#6E515F]" />
                {formattedPhone}
              </a>
            )}
            <a
              href={`mailto:${settings?.supportEmail || 'care@swakee.in'}`}
              className="flex items-center gap-3 text-[#1D1B1E] hover:text-[#6E515F]"
            >
              <Mail className="h-4 w-4 text-[#6E515F]" />
              {settings?.supportEmail || 'care@swakee.in'}
            </a>
            <a
              href={`https://instagram.com/${encodeURIComponent(instagramHandle.replace(/^@/, ''))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-[#1D1B1E] hover:text-[#6E515F]"
            >
              <Instagram className="h-4 w-4 text-[#6E515F]" />
              {instagramHandle}
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-7">
            <h2 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">
              Send an Enquiry
            </h2>

            {submitted ? (
              <div className="mt-6 rounded-xl bg-[#EFEAF4]/70 p-6 text-sm text-[#1D1B1E]">
                Thank you for reaching out. Your enquiry has been logged and our team will respond
                shortly.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#5C555E]">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5C555E]">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit Indian mobile"
                      className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">Message *</label>
                  <textarea
                    required
                    minLength={6}
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us the shade, power, or delivery PIN code you are enquiring about..."
                    className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] p-3.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-[#1D1B1E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34] disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const POLICIES: Record<string, { title: string; sections: Array<{ heading: string; body: string }> }> = {
  shipping: {
    title: 'Shipping Policy (India)',
    sections: [
      {
        heading: 'Pan-India Dispatch',
        body: 'Orders are dispatched across serviceable Indian PIN codes after prescription and stock verification. Metro deliveries typically arrive within 2–5 business days, and non-metro regions within 4–7 business days.',
      },
      {
        heading: 'Delivery Charges',
        body: 'Standard delivery fees and complimentary shipping thresholds are displayed transparently in INR (₹) at checkout and can be updated by SWAKEE management.',
      },
      {
        heading: 'Order Tracking',
        body: 'Every confirmed order receives a unique SWAKEE order reference that can be tracked online on our Track Order page.',
      },
    ],
  },
  returns: {
    title: 'Return & Replacement Policy',
    sections: [
      {
        heading: 'Hygiene & Medical-Device Standard',
        body: 'Because contact lenses are sterile personal medical devices, opened, unsealed, or worn lens boxes cannot be returned or exchanged under hygiene and Indian consumer safety rules.',
      },
      {
        heading: 'Unopened Boxes & Damaged Shipments',
        body: 'If you receive a damaged outer package, wrong power, or wrong shade, notify SWAKEE within 48 hours of delivery with unboxing photographs and batch code details for a replacement or refund on unopened, factory-sealed boxes.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Data We Collect',
        body: 'We collect only the information required to process contact lens orders, verify prescriptions, respond to WhatsApp or contact enquiries, and deliver across India — including name, shipping address, phone number, email, and optical power details.',
      },
      {
        heading: 'Indian Data Protection & Security',
        body: 'Customer data is processed in alignment with applicable Indian digital personal data protection principles. We never sell personal data to third parties. Authentication tokens are verified securely on the server.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    sections: [
      {
        heading: 'Medical-Device & Prescription Compliance',
        body: 'Contact lenses (both prescription and zero-power cosmetic lenses) are regulated medical devices in India. By ordering from SWAKEE, you confirm that you have undergone a recent eye examination by a qualified optometrist or ophthalmologist and are ordering lenses suited to your eye health and base curve.',
      },
      {
        heading: 'Pricing & GST',
        body: 'All prices are listed in Indian Rupees (INR ₹) inclusive of applicable GST (HSN 90013000). SWAKEE reserves the right to cancel orders in case of unverifiable prescriptions or inventory unavailability.',
      },
    ],
  },
};

export function PolicyPage() {
  const { type } = useParams<{ type: string }>();
  const policy = POLICIES[type || 'shipping'] || POLICIES.shipping;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
        SWAKEE Policies
      </p>
      <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
        {policy.title}
      </h1>

      <div className="mt-10 space-y-8 rounded-2xl border border-[#1D1B1E]/10 bg-white p-8">
        {policy.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">
              {sec.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#464049]">{sec.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
