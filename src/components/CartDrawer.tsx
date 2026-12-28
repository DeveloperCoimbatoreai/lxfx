"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, Truck, Tag, ArrowRight, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CartModel } from "@/models/CartModel";
import { formatINR } from "@/lib/types";
import { AnimatedImage } from "./AnimatedImage";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateQty,
    removeFromCart,
    promoCode,
    setPromoCode,
    showToast,
  } = useStore();

  const [promoInput, setPromoInput] = useState(promoCode);

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  const totals = CartModel.calculateTotals(cart, promoCode);

  function handleApplyPromo(e: React.FormEvent) {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (["GLOW10", "LXFX15", "FIRST200"].includes(code)) {
      setPromoCode(code);
      showToast(`Promo code ${code} applied!`);
    } else {
      showToast("Try GLOW10 (10% off), LXFX15 (15% off ₹1499+), or FIRST200");
    }
  }

  return (
    <div
      aria-hidden={!cartOpen}
      className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ease-out ${
        cartOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />

      {/* Sliding Drawer */}
      <aside
        className={`relative w-full max-w-md bg-[#FFF7F8] h-full shadow-2xl flex flex-col will-change-transform transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          cartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#F3C8D2] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#2B161C]" />
            <h2 className="font-editorial text-2xl font-medium">Your Ritual Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-2 rounded-full hover:bg-[#FFF0F3] transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="px-6 py-3 bg-[#FFF0F3] border-b border-[#F3C8D2]">
          <div className="flex items-center gap-2 text-xs text-[#2C2623] mb-1.5">
            <Truck className="w-4 h-4 text-[#B85D76]" />
            {totals.freeShippingRemaining === 0 && cart.length > 0 ? (
              <span className="font-medium text-[#2E5E3E]">
                You&apos;ve unlocked <strong>FREE Express Shipping</strong>!
              </span>
            ) : (
              <span>
                Add <strong>{formatINR(totals.freeShippingRemaining)}</strong> more for{" "}
                <strong>FREE Shipping</strong>
              </span>
            )}
          </div>
          <div className="w-full h-1.5 bg-[#EFC0CB] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#4A2530] rounded-full transition-all duration-500 ease-out"
              style={{ width: `${totals.freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3.5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#FFF0F3] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#B85D76]" />
              </div>
              <h3 className="font-editorial text-2xl text-[#2B161C]">Your bag is empty</h3>
              <p className="text-xs text-[#75525C] mt-1 max-w-xs">
                Explore our clinically tested serums, sunscreens, and curated 3-step combos.
              </p>
              <Link
                href="/collections"
                onClick={() => setCartOpen(false)}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-medium hover:bg-[#4A2530]"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex gap-3.5 p-3 rounded-2xl bg-[#FFF0F3] border border-[#EAE0D7] transition-all duration-200"
              >
                <AnimatedImage
                  src={item.image}
                  alt={item.name}
                  containerClassName="w-20 h-20 rounded-xl bg-white shrink-0"
                  className="w-full h-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="text-sm font-semibold text-[#2B161C] leading-snug line-clamp-2 hover:text-[#B85D76]"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.size)}
                      className="text-[#8E8279] hover:text-[#C85A53] p-1"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[11px] text-[#8A626D] mt-0.5">{item.size}</p>
                  <div className="flex items-center justify-between mt-2.5">
                    <div className="flex items-center border border-[#EBBAC6] rounded-full bg-[#FFF7F8]">
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.size, -1)}
                        className="p-1.5 hover:bg-[#FFE4EA] rounded-l-full"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.size, 1)}
                        className="p-1.5 hover:bg-[#FFE4EA] rounded-r-full"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-[#2B161C]">
                        {formatINR(item.price * item.quantity)}
                      </span>
                      {item.mrp > item.price && (
                        <span className="block text-[10px] text-[#8E8279] line-through">
                          {formatINR(item.mrp * item.quantity)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary */}
        {cart.length > 0 && (
          <div className="border-t border-[#F3C8D2] px-6 py-4 bg-[#FFF7F8] space-y-3">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#B85D76] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (try GLOW10)"
                  className="w-full pl-8 pr-3 py-2 rounded-full bg-[#FFF0F3] border border-[#EFC0CB] text-xs focus:outline-none focus:border-[#B85D76]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#FFE0E6] text-[#2B161C] text-xs font-semibold hover:bg-[#DFCFC0] transition-colors"
              >
                Apply
              </button>
            </form>

            <div className="space-y-1.5 text-xs text-[#593A43]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium">{formatINR(totals.subtotal)}</span>
              </div>
              {totals.mrpSavings > 0 && (
                <div className="flex justify-between text-[#2E5E3E]">
                  <span>Catalog / Combo Savings</span>
                  <span>-{formatINR(totals.mrpSavings)}</span>
                </div>
              )}
              {totals.discount > 0 && (
                <div className="flex justify-between text-[#2E5E3E] font-medium">
                  <span>Promo ({promoCode.toUpperCase()})</span>
                  <span>-{formatINR(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{totals.shippingFee === 0 ? "FREE" : formatINR(totals.shippingFee)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#2B161C] pt-2 border-t border-[#F3C8D2]">
                <span>Total</span>
                <span>{formatINR(totals.total)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="w-full py-3 rounded-full bg-[#2B161C] text-[#FFF7F8] text-sm font-medium hover:bg-[#4A2530] transition-colors flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
