"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Package, Truck, CheckCircle2, Clock } from "lucide-react";
import { formatINR } from "@/lib/types";

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  city: string;
  state: string;
  pinCode: string;
  status: string;
  trackingNumber: string | null;
  total: number;
  createdAt: string;
  items: Array<{ id: string; name: string; size: string; price: number; quantity: number; image: string }>;
}

const STEPS = ["Pending", "Packed", "Shipped", "Delivered"];

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const initial = searchParams.get("order") || "";
  const [orderNum, setOrderNum] = useState(initial);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function lookup(num: string) {
    if (!num.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/orders?orderNumber=${encodeURIComponent(num.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Order not found");
      } else {
        setOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initial) lookup(initial);
  }, [initial]);

  const currentStepIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="text-center mb-8">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
          Order Tracking
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#2B161C] mt-1">
          Track Your LXFX Ritual
        </h1>
        <p className="text-xs text-[#75525C] mt-2">
          Enter your order number (try <code className="bg-[#FFF0F3] px-1.5 py-0.5 rounded">LXFX-2026-1001</code> or <code className="bg-[#FFF0F3] px-1.5 py-0.5 rounded">LXFX-2026-1002</code>)
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(orderNum);
        }}
        className="flex gap-2 max-w-lg mx-auto"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8E8279] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={orderNum}
            onChange={(e) => setOrderNum(e.target.value)}
            placeholder="LXFX-2026-1001"
            className="w-full pl-10 pr-4 py-3 rounded-full bg-[#FFF0F3] border border-[#EBBAC6] text-sm focus:outline-none focus:border-[#B85D76]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold hover:bg-[#4A2530]"
        >
          {loading ? "Searching..." : "Track"}
        </button>
      </form>

      {error && (
        <p className="text-center text-xs text-[#8F3530] mt-4 font-medium">{error}</p>
      )}

      {order && (
        <div className="mt-10 bg-[#FFF0F3] rounded-3xl p-6 sm:p-8 border border-[#F3C8D2] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EFC0CB]">
            <div>
              <p className="text-xs text-[#8A626D]">Order Number</p>
              <p className="text-lg font-bold text-[#2B161C]">{order.orderNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#8A626D]">Status</p>
              <span className="inline-block px-3 py-1 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold mt-0.5">
                {order.status}
              </span>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="grid grid-cols-4 gap-2">
            {STEPS.map((s, idx) => {
              const done = currentStepIdx >= idx;
              return (
                <div key={s} className="text-center">
                  <div
                    className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center text-xs font-bold ${
                      done ? "bg-[#4A2530] text-white" : "bg-[#F3C8D2] text-[#8E8279]"
                    }`}
                  >
                    {idx === 0 && <Clock className="w-4 h-4" />}
                    {idx === 1 && <Package className="w-4 h-4" />}
                    {idx === 2 && <Truck className="w-4 h-4" />}
                    {idx === 3 && <CheckCircle2 className="w-4 h-4" />}
                  </div>
                  <p className={`text-[11px] mt-1.5 font-medium ${done ? "text-[#2B161C]" : "text-[#8E8279]"}`}>
                    {s}
                  </p>
                </div>
              );
            })}
          </div>

          {order.trackingNumber && (
            <div className="bg-[#FFF7F8] rounded-2xl p-4 text-xs flex justify-between items-center border border-[#F5D0D8]">
              <span className="text-[#75525C]">Courier Tracking ID</span>
              <span className="font-mono font-semibold text-[#2B161C]">{order.trackingNumber}</span>
            </div>
          )}

          {/* Items */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8A626D]">Items</h3>
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 bg-[#FFF7F8] p-3 rounded-2xl">
                <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-[#2B161C]">{item.name}</p>
                  <p className="text-[11px] text-[#8A626D]">{item.size} × {item.quantity}</p>
                </div>
                <span className="text-xs font-bold">{formatINR(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-[#EFC0CB] text-sm font-bold">
            <span>Total Paid ({order.city}, {order.pinCode})</span>
            <span>{formatINR(order.total)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs">Loading tracker...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}
