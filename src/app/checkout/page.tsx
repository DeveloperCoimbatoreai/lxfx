"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lock, Truck, Smartphone, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CartModel } from "@/models/CartModel";
import { formatINR } from "@/lib/types";
import { downloadOrderInvoice } from "@/lib/invoice";

const INDIAN_STATES = [
  "Andhra Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala",
  "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu",
  "Telangana", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

export default function CheckoutPage() {
  const { cart, promoCode, clearCart, user } = useStore();

  const [form, setForm] = useState({
    customerName: user?.name || "",
    customerEmail: user?.email || "",
    customerPhone: "",
    shippingAddress: "",
    city: "",
    state: "Tamil Nadu",
    pinCode: "",
    deliveryNotes: "",
    paymentMethod: "UPI" as const,
  });

  const totals = CartModel.calculateTotals(cart, promoCode, form.pinCode);
  const { subtotal, discount, shippingFee, shippingZone, total } = totals;

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    total: number;
    customerEmail: string;
    paymentMethod: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(form.pinCode.trim())) {
      setError("Please enter a valid 6-digit Indian PIN code (e.g., 641018).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          promoCode,
          items: cart.map((i) => ({
            productId: i.productId,
            size: i.size,
            price: i.price,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place order");
        return;
      }
      setConfirmedOrder({
        orderNumber: data.order.orderNumber,
        total: data.order.total,
        customerEmail: data.order.customerEmail,
        paymentMethod: data.order.paymentMethod,
      });
      clearCart();
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-[#FFF0F3] rounded-3xl p-8 sm:p-12 border border-[#F3C8D2] space-y-5">
          <CheckCircle2 className="w-14 h-14 text-[#2E5E3E] mx-auto" />
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
            Order Confirmed
          </p>
          <h1 className="font-editorial text-4xl text-[#2B161C]">
            Thank you for your ritual order!
          </h1>
          <p className="text-sm text-[#664650]">
            Your order <strong className="text-[#2B161C]">{confirmedOrder.orderNumber}</strong> for{" "}
            <strong>{formatINR(confirmedOrder.total)}</strong> ({confirmedOrder.paymentMethod}) has been placed.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Link
              href={`/track-order?order=${encodeURIComponent(confirmedOrder.orderNumber)}`}
              className="px-6 py-3 rounded-[10px] bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold hover:bg-[#4A2530] inline-flex items-center gap-2"
            >
              Track Your Order <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() =>
                downloadOrderInvoice({
                  orderNumber: confirmedOrder.orderNumber,
                  customerName: form.customerName,
                  customerPhone: form.customerPhone,
                  city: form.city,
                  state: form.state,
                  pinCode: form.pinCode,
                  status: "Pending",
                  total: confirmedOrder.total,
                  items: [],
                })
              }
              className="px-6 py-3 rounded-[10px] bg-white border border-[#EBBAC6] text-[#2B161C] text-xs font-semibold hover:bg-[#FFF0F3] cursor-pointer"
            >
              Download Invoice
            </button>
            <Link
              href="/collections"
              className="px-6 py-3 rounded-[10px] border border-[#EBBAC6] text-xs font-semibold hover:bg-white"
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
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl text-[#2B161C]">Your bag is empty</h1>
        <p className="text-xs text-[#75525C] mt-2">Add products to your bag before checking out.</p>
        <Link
          href="/collections"
          className="mt-5 inline-block px-6 py-2.5 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-medium"
        >
          Shop LXFX
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
          Secure Checkout
        </p>
        <h1 className="font-editorial text-4xl text-[#2B161C] mt-1">Complete Your Order</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Shipping & Payment Form */}
        <div className="lg:col-span-7 space-y-6">
          {error && (
            <div className="p-3.5 rounded-2xl bg-[#FDF0EE] border border-[#E5B8B2] text-xs text-[#8F3530] font-medium">
              {error}
            </div>
          )}

          {/* Contact */}
          <div className="bg-[#FFF0F3] rounded-2xl p-6 border border-[#F5D0D8] space-y-4">
            <h2 className="font-editorial text-2xl text-[#2B161C]">1. Contact Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#593A43] mb-1">Full Name *</label>
                <input
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Priya Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-[#EBBAC6] text-xs focus:outline-none focus:border-[#B85D76]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#593A43] mb-1">Phone Number *</label>
                <input
                  required
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-[#EBBAC6] text-xs focus:outline-none focus:border-[#B85D76]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#593A43] mb-1">Email Address *</label>
                <input
                  required
                  type="email"
                  value={form.customerEmail}
                  onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                  placeholder="priya@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-[#EBBAC6] text-xs focus:outline-none focus:border-[#B85D76]"
                />
              </div>
            </div>
          </div>

          {/* Indian Shipping Address */}
          <div className="bg-[#FFF0F3] rounded-2xl p-6 border border-[#F5D0D8] space-y-4">
            <h2 className="font-editorial text-2xl text-[#2B161C] flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#B85D76]" /> 2. Shipping Address (India)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#593A43] mb-1">Street Address / Apartment *</label>
                <input
                  required
                  value={form.shippingAddress}
                  onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                  placeholder="42, Rose Garden Residency, Indiranagar"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-[#EBBAC6] text-xs focus:outline-none focus:border-[#B85D76]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#593A43] mb-1">City *</label>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Coimbatore"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-[#EBBAC6] text-xs focus:outline-none focus:border-[#B85D76]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#593A43] mb-1">State *</label>
                <select
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-[#EBBAC6] text-xs focus:outline-none"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#593A43] mb-1">6-Digit PIN Code *</label>
                <input
                  required
                  maxLength={6}
                  pattern="\d{6}"
                  value={form.pinCode}
                  onChange={(e) => setForm({ ...form, pinCode: e.target.value.replace(/\D/g, "") })}
                  placeholder="641018"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-[#EBBAC6] text-xs focus:outline-none focus:border-[#B85D76]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#593A43] mb-1">Delivery Notes (Optional)</label>
                <input
                  value={form.deliveryNotes}
                  onChange={(e) => setForm({ ...form, deliveryNotes: e.target.value })}
                  placeholder="Leave with security"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F8] border border-[#EBBAC6] text-xs focus:outline-none focus:border-[#B85D76]"
                />
              </div>
            </div>
          </div>

          {/* Payment Method (UPI Only) */}
          <div className="bg-[#FFF0F3] rounded-2xl p-6 border border-[#F5D0D8] space-y-4">
            <h2 className="font-editorial text-2xl text-[#2B161C]">3. Payment Method</h2>
            <div className="p-4 rounded-[6px] border bg-[#2B161C] text-[#FFF7F8] border-[#2B161C] flex items-center gap-3">
              <Smartphone className="w-5 h-5 shrink-0" />
              <div>
                <p className="text-xs font-semibold">UPI / GPay / PhonePe / Paytm</p>
                <p className="text-[11px] text-[#F2C6D2]">Instant verified online payment</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-[#FFF0F3] rounded-2xl p-6 border border-[#F5D0D8] sticky top-28 space-y-4">
            <h2 className="font-editorial text-2xl text-[#2B161C]">Order Summary</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={`${item.productId}-${item.size}`} className="flex items-center gap-3">
                  <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover bg-white" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#2B161C] truncate">{item.name}</p>
                    <p className="text-[11px] text-[#8A626D]">{item.size} × {item.quantity}</p>
                  </div>
                  <span className="text-xs font-bold">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#EFC0CB] pt-4 space-y-2 text-xs text-[#593A43]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#2E5E3E] font-medium">
                  <span>Promo ({promoCode.toUpperCase()})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping ({shippingZone})</span>
                <span>{formatINR(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#2B161C] pt-2 border-t border-[#EFC0CB]">
                <span>Total Payable</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[#2B161C] text-[#FFF7F8] text-sm font-semibold hover:bg-[#4A2530] disabled:opacity-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {submitting ? "Placing Order..." : `Pay ${formatINR(total)}`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
