"use client";

import React from "react";
import Link from "next/link";
import { Star, Eye, ShoppingBag } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { formatINR } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { AnimatedImage } from "./AnimatedImage";
import { WishlistHeartButton } from "./WishlistHeartButton";
import { ScrollReveal } from "./ScrollReveal";

export function ProductCard({
  product,
  index = 0,
  variant = "default",
}: {
  product: ProductDTO;
  index?: number;
  variant?: "default" | "glass";
}) {
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();
  const wishlisted = isWishlisted(product.id);
  const isGlass = variant === "glass";

  return (
    <ScrollReveal delayMs={Math.min(index, 6) * 55} className="h-full">
      <div
        className={`h-full group flex flex-col overflow-hidden transition-all duration-300 ${
          isGlass
            ? "rounded-[8px] bg-[#FFF7F8]/68 backdrop-blur-xl border border-white/80 hover:border-[#E6B0BE] shadow-[0_12px_32px_-12px_rgba(28,25,23,0.12),inset_0_1px_1px_rgba(255,255,255,0.9)] hover:bg-[#FFF7F8]/80 hover:shadow-[0_18px_40px_-14px_rgba(28,25,23,0.18)]"
            : "rounded-2xl bg-[#FFF0F3] border border-[#F5D0D8] hover:border-[#E4A8B7] hover:shadow-md"
        }`}
      >
        {/* Image Container (No Background) */}
        <div className="relative aspect-[4/4.3] overflow-hidden bg-transparent">
          <Link href={`/products/${product.slug}`} className="block w-full h-full relative">
            <AnimatedImage
              src={product.image}
              alt={product.name}
              containerClassName="w-full h-full"
              className={`w-full h-full object-cover ${
                product.hoverImage
                  ? "group-hover:opacity-0 group-hover:scale-105"
                  : "group-hover:scale-105"
              }`}
            />
            {product.hoverImage && (
              <img
                src={product.hoverImage}
                alt={`${product.name} alternate view`}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
              />
            )}
          </Link>

          {/* Top-Left Glassmorphism Overlay Badge (10px corner radius) */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
            {product.isNewArrival && (
              <span className="px-2.5 py-1 rounded-[10px] bg-[#B85D76]/75 backdrop-blur-md border border-white/30 text-[#FFF7F8] text-[10px] font-semibold tracking-wider uppercase shadow-sm">
                New Arrival
              </span>
            )}
            {product.isCombo && (
              <span className="px-2.5 py-1 rounded-[10px] bg-[#2B161C]/65 backdrop-blur-md border border-white/25 text-[#FFF7F8] text-[10px] font-semibold tracking-wider uppercase shadow-sm">
                Ritual Combo
              </span>
            )}
            {!product.isCombo && !product.isNewArrival && (product.badgeLabel || product.claims[0]) && (
              <span className="px-2.5 py-1 rounded-[10px] bg-white/65 backdrop-blur-md text-[#2B161C] text-[10px] font-semibold border border-white/75 shadow-sm">
                {product.badgeLabel || product.claims[0]}
              </span>
            )}
          </div>

          {/* Frameless Pink Wishlist Heart */}
          <WishlistHeartButton
            wishlisted={wishlisted}
            onToggle={() => toggleWishlist(product)}
            productName={product.name}
            className="absolute top-3 right-3 z-10"
            iconClassName="w-5 h-5"
          />

          {/* Quick View Hover Pill */}
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-white text-[#2B161C] text-[11px] font-semibold shadow-sm flex items-center gap-1.5 whitespace-nowrap hover:bg-white cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" /> Quick View
          </button>
        </div>

        {/* Product Details */}
        <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#B85D76] font-semibold">
              LXFX
            </p>
            <Link href={`/products/${product.slug}`}>
              <h3 className="text-[13.5px] sm:text-[14px] font-semibold text-[#2B161C] leading-snug mt-0.5 line-clamp-2 hover:text-[#B85D76] transition-colors">
                {product.name}
              </h3>
            </Link>
            <p className="text-[11px] text-[#8A626D] mt-0.5">{product.size}</p>

            {/* Rating */}
            <div className="flex items-center gap-1 mt-2">
              <div className="flex items-center text-[#D48A3B]">
                {[...Array(5)].map((_, idx) => (
                  <Star key={idx} className="w-3 h-3 fill-current" />
                ))}
              </div>
              <span className="text-[11px] font-medium text-[#593A43] ml-1">
                {product.rating.toFixed(1)}
              </span>
              <span className="text-[11px] text-[#8E8279]">
                ({product.reviewCount >= 1000 ? `${(product.reviewCount / 1000).toFixed(1)}k` : product.reviewCount})
              </span>
            </div>
          </div>

          {/* Price + Add to Bag */}
          <div className="mt-3 pt-3 border-t border-[#F3C8D2]/80">
            <div className="flex items-center flex-wrap gap-1.5 mb-2.5">
              <span className="text-[15px] font-bold text-[#2B161C]">
                {formatINR(product.price)}
              </span>
              {product.mrp > product.price && (
                <>
                  <span className="text-xs text-[#8E8279] line-through">
                    {formatINR(product.mrp)}
                  </span>
                  <span className="ml-auto px-2 py-0.5 rounded-[6px] bg-[#F5D6D2] text-[#8F3530] text-[10px] font-bold">
                    {product.discountPercent}% OFF
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => addToCart(product)}
              className="lxfx-btn-sheen w-full py-2 px-3 rounded-[6px] bg-[#2B161C] text-[#FFF7F8] text-xs font-medium hover:bg-[#4A2530] disabled:opacity-40 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {product.stock <= 0 ? "Out of Stock" : "Add to Bag"}
            </button>
          </div>
        </div>
      </div>
    </ScrollReveal>
  );
}
