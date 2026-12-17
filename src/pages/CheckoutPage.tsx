import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Building2,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { OrderRecord } from '../types/store';
import {
  buildCartWhatsAppMessage,
  buildWhatsAppUrl,
  formatInr,
  logWhatsAppEnquiry,
} from '../utils/whatsapp';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

type PaymentChoice = 'UPI' | 'CARD' | 'NETBANKING' | 'COD' | 'WHATSAPP_ENQUIRY';

export function CheckoutPage() {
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
    clearCart,
    profile,
    getIdToken,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState(profile?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(profile?.email || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pincode, setPincode] = useState('');

  // Prescription verification
  const [hasValidPrescription, setHasValidPrescription] = useState(true);
  const [optometristName, setOptometristName] = useState('');
  const [prescriptionDate, setPrescriptionDate] = useState('');
  const [prescriptionNotes, setPrescriptionNotes] = useState('');
  const [safetyAcknowledged, setSafetyAcknowledged] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentChoice>('UPI');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const hasPowerItem = cart.some(
    (item) =>
      item.lensType !== 'Lens Care Solution' &&
      (!item.rightEyePower.includes('0.00') || !item.leftEyePower.includes('0.00')),
  );

  const waCartMessage = buildCartWhatsAppMessage({
    items: cart,
    subtotalInr: cartSubtotal,
    promoCode: promoDiscountInr > 0 ? promoCode.toUpperCase() : undefined,
    promoDiscountInr,
    deliveryChargeInr: deliveryCharge,
    totalInr: cartTotal,
  });
  const waCartUrl = buildWhatsAppUrl(settings?.whatsappNumber, waCartMessage);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!safetyAcknowledged) {
      setError('Please acknowledge the contact lens safety and prescription verification notice.');
      return;
    }

    setSubmitting(true);
    try {
      const token = await getIdToken();
      const firstItem = cart[0];
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          website: honeypot,
          customerName,
          customerEmail,
          customerPhone: customerPhone.replace(/\D/g, ''),
          shippingAddress: {
            line1,
            line2,
            landmark,
            city,
            state: stateName,
            pincode: pincode.replace(/\D/g, ''),
            country: 'India',
          },
          items: cart.map((item) => ({
            productId: item.productId,
            rightEyePower: item.rightEyePower,
            leftEyePower: item.leftEyePower,
            quantity: item.quantity,
          })),
          prescriptionMeta: {
            requiresPower: hasPowerItem,
            hasValidPrescription,
            optometristName,
            prescriptionDate,
            rightEyePower: firstItem?.rightEyePower || '0.00 (Plano)',
            leftEyePower: firstItem?.leftEyePower || '0.00 (Plano)',
            safetyAcknowledged,
            notes: prescriptionNotes,
          },
          paymentMethod,
          promoCode: promoCode.trim().toUpperCase(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not place order. Please review your details.');
      } else {
        setConfirmedOrder(data as OrderRecord);
        clearCart();
        showToast(`Order ${data.orderNumber} placed successfully`);
      }
    } catch {
      setError('Network error while submitting order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const orderWaMessage = `Hello SWAKEE Team!\n\nI just placed Order #${confirmedOrder.orderNumber}.\nName: ${confirmedOrder.customerName}\nTotal: ${formatInr(confirmedOrder.totalInr)}\nPayment Method: ${confirmedOrder.paymentMethod}\n\nPlease confirm prescription verification and dispatch timeline.\n\nThank you.`;
    const orderWaUrl = buildWhatsAppUrl(settings?.whatsappNumber, orderWaMessage);

    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-[#1D1B1E]/10 bg-white p-8 sm:p-10">
          <div className="flex items-center gap-3 text-[#6E515F]">
            <CheckCircle2 className="h-7 w-7" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">
              Order Confirmed
            </span>
          </div>
          <h1 className="mt-3 font-editorial text-4xl font-medium text-[#1D1B1E]">
            Thank you, {confirmedOrder.customerName}
          </h1>
          <p className="mt-2 text-sm text-[#5C555E]">
            Order Reference:{' '}
            <span className="font-mono font-semibold text-[#1D1B1E]">
              {confirmedOrder.orderNumber}
            </span>
          </p>

          {/* GST-Ready Invoice Summary */}
          <div className="mt-8 rounded-2xl bg-[#FAF8F5] p-6 border border-[#1D1B1E]/8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D1B1E]/10 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D1B1E]">
                  GST-Ready Order Summary
                </p>
                <p className="text-xs text-[#5C555E]">
                  SWAKEE India · HSN 90013000 · GSTIN: {settings?.gstin || 'Pending'}
                </p>
              </div>
              <span className="font-mono text-xs text-[#5C555E]">
                {new Date(confirmedOrder.createdAt).toLocaleDateString('en-IN')}
              </span>
            </div>

            <div className="mt-4 divide-y divide-[#1D1B1E]/8 text-sm">
              {confirmedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between gap-4 py-3">
                  <div>
                    <p className="font-medium text-[#1D1B1E]">{item.name}</p>
                    <p className="text-xs text-[#5C555E]">
                      {item.colour} · R: {item.rightEyePower} / L: {item.leftEyePower} · Qty{' '}
                      {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium text-[#1D1B1E] tabular-nums">
                    {formatInr(item.unitPriceInr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <dl className="mt-4 space-y-1.5 border-t border-[#1D1B1E]/10 pt-4 text-xs text-[#5C555E]">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="tabular-nums text-[#1D1B1E]">
                  {formatInr(confirmedOrder.subtotalInr)}
                </dd>
              </div>
              {confirmedOrder.discountInr > 0 && (
                <div className="flex justify-between text-[#6E515F]">
                  <dt>Offer &amp; Savings</dt>
                  <dd className="tabular-nums">− {formatInr(confirmedOrder.discountInr)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>Embedded GST (12%)</dt>
                <dd className="tabular-nums">{formatInr(confirmedOrder.gstInr)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Delivery</dt>
                <dd className="tabular-nums text-[#1D1B1E]">
                  {confirmedOrder.deliveryChargeInr === 0
                    ? 'Complimentary'
                    : formatInr(confirmedOrder.deliveryChargeInr)}
                </dd>
              </div>
              <div className="flex justify-between pt-2 text-base font-semibold text-[#1D1B1E]">
                <dt>Total Payable ({confirmedOrder.paymentMethod})</dt>
                <dd className="tabular-nums">{formatInr(confirmedOrder.totalInr)}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 text-xs text-[#5C555E]">
            <p className="font-semibold text-[#1D1B1E]">Shipping To:</p>
            <p className="mt-1">
              {confirmedOrder.shippingAddress.line1}
              {confirmedOrder.shippingAddress.line2
                ? `, ${confirmedOrder.shippingAddress.line2}`
                : ''}
              , {confirmedOrder.shippingAddress.city}, {confirmedOrder.shippingAddress.state} –{' '}
              {confirmedOrder.shippingAddress.pincode}, India
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={orderWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#1D1B1E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34]"
            >
              <MessageCircle className="h-4 w-4" />
              Confirm Order on WhatsApp
            </a>
            <Link
              to="/track-order"
              className="inline-flex items-center rounded-full border border-[#1D1B1E]/20 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D1B1E] hover:bg-[#EFEAF4]"
            >
              Track Order
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center rounded-full px-5 py-3 text-xs font-medium text-[#5C555E] hover:text-[#1D1B1E]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-editorial text-4xl text-[#1D1B1E]">Your Bag is Empty</h1>
        <p className="mt-2 text-sm text-[#5C555E]">
          Add contact lenses to your shopping bag before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-[#1D1B1E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]"
        >
          Shop Lenses
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#1D1B1E]/10 pb-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
          India Checkout
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
          Delivery &amp; Prescription Verification
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-8">
          {/* Honeypot */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          {/* 1. Contact & Indian Shipping Address */}
          <section className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">
              1. Contact &amp; Shipping Address (India)
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#5C555E]">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Aaradhya Sharma"
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C555E]">Email Address *</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C555E]">
                  Indian Mobile Number (10 digits) *
                </label>
                <input
                  type="tel"
                  required
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="98XXXXXXXX"
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#8C6D7B] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#5C555E]">
                  Flat / House No., Building, Street *
                </label>
                <input
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="402, Lotus Residency, Linking Road"
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C555E]">
                  Area / Locality (Optional)
                </label>
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="Bandra West"
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C555E]">
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Near City Park"
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C555E]">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai"
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C555E]">State / UT *</label>
                <select
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C555E]">
                  PIN Code (6 digits) *
                </label>
                <input
                  type="text"
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="400050"
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#8C6D7B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C555E]">Country</label>
                <input
                  type="text"
                  readOnly
                  value="India"
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/10 bg-[#F2ECE4]/60 px-3.5 py-2.5 text-sm text-[#5C555E]"
                />
              </div>
            </div>
          </section>

          {/* 2. Prescription Verification */}
          <section className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#6E515F]" />
              <h2 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">
                2. Prescription &amp; Optical Safety Verification
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#5C555E]">
              In accordance with Indian medical-device optical safety standards, contact lenses
              (including cosmetic 0.00 Plano lenses) require a valid fitting assessment by a
              qualified eye care professional.
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#5C555E]">
                  Optometrist / Clinic Name {hasPowerItem ? '(Recommended)' : '(Optional)'}
                </label>
                <input
                  type="text"
                  value={optometristName}
                  onChange={(e) => setOptometristName(e.target.value)}
                  placeholder="Dr. Meera Eye Clinic"
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C555E]">
                  Last Eye Exam Date
                </label>
                <input
                  type="date"
                  value={prescriptionDate}
                  onChange={(e) => setPrescriptionDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#5C555E]">
                  Prescription / Fitting Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={prescriptionNotes}
                  onChange={(e) => setPrescriptionNotes(e.target.value)}
                  placeholder="Share base curve preference or mention if you will send your prescription photo on WhatsApp..."
                  className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] p-3 text-sm focus:border-[#8C6D7B] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-3 text-xs text-[#464049]">
              <input
                type="checkbox"
                checked={hasValidPrescription}
                onChange={(e) => setHasValidPrescription(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#1D1B1E]"
              />
              <span>
                I confirm that the selected lens powers match my current contact lens prescription
                (or I will verify my prescription with SWAKEE via WhatsApp prior to dispatch).
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#EFEAF4]/65 p-3.5 text-xs text-[#1D1B1E]">
              <input
                type="checkbox"
                required
                checked={safetyAcknowledged}
                onChange={(e) => setSafetyAcknowledged(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#1D1B1E]"
              />
              <span>
                <strong>Mandatory Safety Acknowledgement:</strong> I understand contact lenses are
                regulated medical devices, decorative lenses are not suitable for every wearer, and
                I agree to follow all hygiene, replacement, and optometrist safety guidance. *
              </span>
            </label>
          </section>

          {/* 3. Payment Method */}
          <section className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">
              3. Payment Method (India)
            </h2>
            <p className="text-xs text-[#5C555E]">
              Gateway-ready checkout for Razorpay / Cashfree / UPI integration. Select your
              preferred payment option below.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    id: 'UPI',
                    label: 'UPI (GPay / PhonePe / Paytm)',
                    desc: 'Instant UPI verification link',
                    icon: Smartphone,
                  },
                  {
                    id: 'CARD',
                    label: 'Credit / Debit Cards',
                    desc: 'RuPay, Visa, Mastercard',
                    icon: CreditCard,
                  },
                  {
                    id: 'NETBANKING',
                    label: 'Net Banking',
                    desc: 'All major Indian banks',
                    icon: Building2,
                  },
                  {
                    id: 'COD',
                    label: 'Cash on Delivery (COD)',
                    desc: 'Pay at your doorstep in INR',
                    icon: Truck,
                  },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-[#1D1B1E] bg-[#EFEAF4]/60'
                        : 'border-[#1D1B1E]/15 bg-white hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#6E515F]" />
                    <div>
                      <p className="text-sm font-semibold text-[#1D1B1E]">{opt.label}</p>
                      <p className="text-xs text-[#5C555E]">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-[#1D1B1E]/10 bg-white p-6 space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">Order Summary</h2>

            <div className="divide-y divide-[#1D1B1E]/8 text-sm">
              {cart.map((item) => (
                <div key={item.key} className="flex justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium text-[#1D1B1E]">{item.name}</p>
                    <p className="text-xs text-[#5C555E]">
                      {item.colour} · R {item.rightEyePower} / L {item.leftEyePower} · ×
                      {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium tabular-nums text-[#1D1B1E]">
                    {formatInr(item.unitPriceInr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <dl className="space-y-2 border-t border-[#1D1B1E]/10 pt-4 text-sm">
              <div className="flex justify-between text-[#5C555E]">
                <dt>Subtotal</dt>
                <dd className="tabular-nums text-[#1D1B1E]">{formatInr(cartSubtotal)}</dd>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-[#6E515F]">
                  <dt>MRP Savings</dt>
                  <dd className="tabular-nums">− {formatInr(cartDiscount)}</dd>
                </div>
              )}
              {promoDiscountInr > 0 ? (
                <div className="flex items-center justify-between text-[#6E515F]">
                  <dt className="flex items-center gap-2">
                    <span>Offer (SWAKEE10 · 10% Off)</span>
                    <button
                      type="button"
                      onClick={() => setPromoCode('')}
                      className="text-[11px] underline hover:text-[#1D1B1E]"
                    >
                      Remove
                    </button>
                  </dt>
                  <dd className="font-semibold tabular-nums">− {formatInr(promoDiscountInr)}</dd>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs text-[#5C555E]">
                  <dt>SWAKEE10 Offer (10% Off)</dt>
                  <dd>
                    <button
                      type="button"
                      onClick={() => setPromoCode('SWAKEE10')}
                      className="font-semibold text-[#6E515F] underline underline-offset-2 hover:text-[#1D1B1E]"
                    >
                      Apply
                    </button>
                  </dd>
                </div>
              )}
              <div className="flex justify-between text-[#5C555E]">
                <dt>Delivery Charges</dt>
                <dd className="tabular-nums text-[#1D1B1E]">
                  {deliveryCharge === 0 ? 'Complimentary' : formatInr(deliveryCharge)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#1D1B1E]/10 pt-3 text-lg font-semibold text-[#1D1B1E]">
                <dt>Total (incl. 12% GST)</dt>
                <dd className="tabular-nums">{formatInr(cartTotal)}</dd>
              </div>
            </dl>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#1D1B1E] py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#322E34] disabled:opacity-60"
            >
              {submitting ? 'Confirming Order...' : `Place Order · ${formatInr(cartTotal)}`}
            </button>

            <div className="relative py-1 text-center text-xs text-[#5C555E]">
              <span>or order directly via concierge</span>
            </div>

            <a
              href={waCartUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                void logWhatsAppEnquiry({
                  source: 'whatsapp_cart',
                  productName: cart.map((i) => i.name).join(', '),
                  quantity: cart.reduce((s, i) => s + i.quantity, 0),
                  estimatedPriceInr: cartTotal,
                  message: waCartMessage,
                })
              }
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#8C6D7B]/50 bg-[#EFEAF4] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D1B1E] hover:bg-[#DDD4E8]"
            >
              <MessageCircle className="h-4 w-4 text-[#6E515F]" />
              Enquire on WhatsApp Instead
            </a>
          </div>
        </div>
      </form>
    </div>
  );
}
