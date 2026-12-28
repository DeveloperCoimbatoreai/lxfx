"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { X, Star, ShoppingBag, Check } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/types";
import { getProductStageBgColor } from "@/lib/productTheme";
import { AnimatedImage } from "./AnimatedImage";
import { WishlistHeartButton } from "./WishlistHeartButton";

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart, toggleWishlist, isWishlisted } =
    useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  useEffect(() => {
    setSelectedVariantIdx(0);
  }, [quickViewProduct?.id]);

  if (!quickViewProduct) return null;

  const p = quickViewProduct;
  const variant = p.variants[selectedVariantIdx] || {
    label: p.size,
    price: p.price,
    mrp: p.mrp,
    size: p.size,
  };
  const wishlisted = isWishlisted(p.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={() => setQuickViewProduct(null)}
      />
      <div className="relative w-full max-w-3xl bg-[#FFF7F8] rounded-3xl shadow-2xl border border-[#F3C8D2] overflow-hidden grid grid-cols-1 md:grid-cols-2 max-h-[90vh]">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-[#FFF7F8]/90 flex items-center justify-center hover:bg-white shadow-sm"
          aria-label="Close quick view"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Image with Exact Pixel-Matched Background Color (Quick View Only) */}
        <div
          style={{ backgroundColor: getProductStageBgColor(p) }}
          className="flex items-center justify-center p-6"
        >
          <AnimatedImage
            src={p.image}
            alt={p.name}
            priority
            containerClassName="w-full h-72 sm:h-80 rounded-[8px]"
            className="w-full h-full object-contain rounded-[8px]"
          />
        </div>

        {/* Details */}
        <div className="p-6 overflow-y-auto flex flex-col justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#B85D76] font-semibold">
              {p.category}
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#2B161C] mt-1">
              {p.name}
            </h2>
            <div className="flex items-center gap-1.5 mt-2">
              <div className="flex text-[#D48A3B]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <span className="text-xs font-medium">{p.rating.toFixed(1)}</span>
              <span className="text-xs text-[#8E8279]">({p.reviewCount} reviews)</span>
            </div>

            <div className="flex items-baseline gap-2.5 mt-4">
              <span className="text-2xl font-bold text-[#2B161C]">
                {formatINR(variant.price)}
              </span>
              {variant.mrp > variant.price && (
                <span className="text-sm text-[#8E8279] line-through">
                  {formatINR(variant.mrp)}
                </span>
              )}
              {p.discountPercent > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#F5D6D2] text-[#8F3530] text-xs font-bold">
                  {p.discountPercent}% OFF
                </span>
              )}
            </div>

            <p className="text-xs text-[#664650] leading-relaxed mt-3">{p.description}</p>

            {/* Variants */}
            {p.variants.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-wider text-[#8A626D] font-semibold mb-2">
                  Size / Option
                </p>
                <div className="flex flex-wrap gap-2">
                  {p.variants.map((v, idx) => (
                    <button
                      key={v.label}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        selectedVariantIdx === idx
                          ? "bg-[#2B161C] text-[#FFF7F8] border-[#2B161C]"
                          : "bg-[#FFF0F3] text-[#2B161C] border-[#EBBAC6] hover:border-[#B85D76]"
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Claims */}
            <div className="flex flex-wrap gap-1.5 mt-4">
              {p.claims.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF0F3] text-[11px] text-[#593A43]"
                >
                  <Check className="w-3 h-3 text-[#B85D76]" /> {c}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#F3C8D2] space-y-2.5">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  addToCart(p, variant.size, variant.price, variant.mrp);
                  setQuickViewProduct(null);
                }}
                className="flex-1 py-2.5 px-4 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold hover:bg-[#4A2530] flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Bag — {formatINR(variant.price)}
              </button>
              <WishlistHeartButton
                wishlisted={wishlisted}
                onToggle={() => toggleWishlist(p)}
                productName={p.name}
                iconClassName="w-6 h-6"
              />
            </div>
            <Link
              href={`/products/${p.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="block text-center text-xs font-medium text-[#75525C] hover:text-[#2B161C] underline underline-offset-4"
            >
              View full ingredients, usage & ritual details →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
