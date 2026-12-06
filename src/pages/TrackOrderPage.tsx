import React, { useState } from 'react';
import { PackageSearch, CheckCircle2 } from 'lucide-react';
import type { OrderRecord } from '../types/store';
import { formatInr } from '../utils/whatsapp';

const STATUS_STEPS = [
  { key: 'placed', label: 'Order Placed' },
  { key: 'prescription_verified', label: 'Prescription Verified' },
  { key: 'packed', label: 'Packed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

export function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderRecord | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber: orderNumber.trim(), contact: contact.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Order not found.');
      } else {
        setOrder(data as OrderRecord);
      }
    } catch {
      setError('Unable to check order status right now.');
    } finally {
      setLoading(false);
    }
  };

  const activeIdx = order
    ? STATUS_STEPS.findIndex((s) => s.key === order.orderStatus)
    : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
          Order Status
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
          Track Your SWAKEE Order
        </h1>
        <p className="mt-3 text-sm text-[#5C555E]">
          Enter your SWAKEE order reference and the email or mobile number used at checkout.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="mt-10 rounded-2xl border border-[#1D1B1E]/10 bg-white p-6 space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#5C555E]">Order Number *</label>
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="SWK-2026-1234-567"
              className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm font-mono focus:border-[#8C6D7B] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C555E]">
              Registered Email or 10-Digit Mobile *
            </label>
            <input
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="you@example.com or 98XXXXXXXX"
              className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#8C6D7B] focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs text-red-800">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-[#1D1B1E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34] disabled:opacity-60"
        >
          <PackageSearch className="h-4 w-4" />
          {loading ? 'Looking up...' : 'Check Status'}
        </button>
      </form>

      {order && (
        <div className="mt-8 rounded-2xl border border-[#1D1B1E]/10 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D1B1E]/10 pb-4">
            <div>
              <p className="font-mono text-sm font-semibold text-[#1D1B1E]">{order.orderNumber}</p>
              <p className="text-xs text-[#5C555E]">
                Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')} ·{' '}
                {order.paymentMethod}
              </p>
            </div>
            <p className="text-base font-semibold text-[#1D1B1E] tabular-nums">
              {formatInr(order.totalInr)}
            </p>
          </div>

          {order.orderStatus === 'cancelled' ? (
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-900">
              This order has been cancelled. {order.trackingNote}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {STATUS_STEPS.map((step, idx) => {
                const reached = idx <= activeIdx;
                return (
                  <div
                    key={step.key}
                    className={`rounded-xl border p-3 text-center ${
                      reached
                        ? 'border-[#8C6D7B] bg-[#EFEAF4]/70 text-[#1D1B1E]'
                        : 'border-[#1D1B1E]/10 text-[#5C555E]/70'
                    }`}
                  >
                    <CheckCircle2
                      className={`mx-auto h-4 w-4 ${reached ? 'text-[#6E515F]' : 'text-[#DDD4E8]'}`}
                    />
                    <p className="mt-2 text-xs font-medium">{step.label}</p>
                  </div>
                );
              })}
            </div>
          )}

          {order.trackingNote && (
            <p className="rounded-xl bg-[#FAF8F5] p-4 text-xs text-[#464049]">
              <strong>Latest Update:</strong> {order.trackingNote}
            </p>
          )}

          <div className="divide-y divide-[#1D1B1E]/8 text-sm">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between py-3">
                <div>
                  <p className="font-medium text-[#1D1B1E]">{item.name}</p>
                  <p className="text-xs text-[#5C555E]">
                    {item.colour} · R {item.rightEyePower} / L {item.leftEyePower} · Qty{' '}
                    {item.quantity}
                  </p>
                </div>
                <span className="tabular-nums font-medium">
                  {formatInr(item.unitPriceInr * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
