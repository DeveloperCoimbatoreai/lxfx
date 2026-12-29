"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Star, ShoppingBag, Eye } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { formatINR } from "@/lib/types";
import { useStore } from "@/context/StoreContext";
import { AnimatedImage } from "./AnimatedImage";
import { WishlistHeartButton } from "./WishlistHeartButton";
import { ScrollReveal } from "./ScrollReveal";

export function BentoBestSellers({ products }: { products: ProductDTO[] }) {
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();
  if (products.length === 0) return null;

  const [featured, second, third, fourth, fifth, sixth] = products;

  return (
    <section className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16">
      {/* Header Row with Line-by-Line Editorial Reveal */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 sm:mb-9">
        <div className="w-full sm:w-auto">
          <ScrollReveal delayMs={0}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-[11px] uppercase tracking-[0.24em] text-[#B85D76] font-semibold">
                  BEST SELLERS
                </span>
                <span className="h-px w-10 sm:w-12 bg-[#EFC0CB]" />
              </div>
              <Link
                href="/collections"
                className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#2B161C]/85 backdrop-blur-md text-[#FFF7F8] text-[11px] font-medium hover:bg-[#4A2530] transition-colors shrink-0"
              >
                Shop All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </ScrollReveal>
          <ScrollReveal delayMs={160}>
            <h2 className="font-editorial text-4xl sm:text-5xl text-[#2B161C] mt-1">
              Loved by Your Skin
            </h2>
          </ScrollReveal>
          <ScrollReveal delayMs={320}>
            <p className="text-xs sm:text-sm text-[#75525C] mt-1.5 max-w-lg">
              Discover our most loved clinical formulas for healthier, naturally radiant skin & hair.
            </p>
          </ScrollReveal>
        </div>
        <ScrollReveal delayMs={420} className="hidden sm:block">
          <Link
            href="/collections"
            className="lxfx-btn-sheen inline-flex items-center gap-2 px-6 py-3 rounded-[10px] bg-[#2B161C] text-[#FFF7F8] text-xs font-medium hover:bg-[#4A2530] transition-colors"
          >
            Shop All Products <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </ScrollReveal>
      </div>

      {/* Bento Box Grid: 2 cols on mobile, 12-col asymmetric bento on lg+ */}
      <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-5">
        {/* BENTO TILE 1: Large Featured Hero Tile (spans 2 cols on mobile, 5 cols x 2 rows on lg) */}
        {featured && (
          <div className="lxfx-card-enter col-span-2 lg:col-span-5 lg:row-span-2 group relative bg-[#FFF0F3] rounded-3xl overflow-hidden border border-[#EAE0D7] hover:border-[#E4A8B7] hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
            <div className="relative flex-1 min-h-[260px] sm:min-h-[340px] lg:min-h-[420px] bg-transparent overflow-hidden">
              <Link href={`/products/${featured.slug}`} className="block w-full h-full">
                <AnimatedImage
                  src={featured.image}
                  alt={featured.name}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover group-hover:scale-105"
                />
              </Link>
              <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-[10px] bg-[#2B161C]/65 backdrop-blur-md border border-white/25 text-[#FFF7F8] text-[10px] font-semibold tracking-wider uppercase shadow-sm">
                {featured.isNewArrival ? "New Arrival" : featured.badgeLabel || "#1 Best Seller"}
              </span>
              <WishlistHeartButton
                wishlisted={isWishlisted(featured.id)}
                onToggle={() => toggleWishlist(featured)}
                productName={featured.name}
                className="absolute top-3 right-3 z-10"
                iconClassName="w-4 h-4"
              />
              <button
                type="button"
                onClick={() => setQuickViewProduct(featured)}
                className="absolute bottom-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity px-3.5 py-1.5 rounded-full bg-[#FFF7F8]/95 text-[#2B161C] text-[11px] font-semibold shadow-sm flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" /> Quick View
              </button>
            </div>
            <div className="p-5 sm:p-6 bg-[#FFF0F3]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#B85D76] font-semibold">
                  LXFX • {featured.size}
                </span>
                <div className="flex items-center gap-1 text-xs">
                  <Star className="w-3.5 h-3.5 fill-[#D48A3B] text-[#D48A3B]" />
                  <span className="font-semibold">{featured.rating.toFixed(1)}</span>
                  <span className="text-[#8E8279]">({featured.reviewCount})</span>
                </div>
              </div>
              <Link href={`/products/${featured.slug}`}>
                <h3 className="font-editorial text-2xl sm:text-3xl text-[#2B161C] mt-1 hover:text-[#B85D76] transition-colors">
                  {featured.name}
                </h3>
              </Link>
              <p className="text-xs text-[#75525C] mt-1.5 line-clamp-2">{featured.description}</p>
              <div className="flex items-center justify-between gap-3 mt-4 pt-4 border-t border-[#F3C8D2]">
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-[#2B161C]">{formatINR(featured.price)}</span>
                  <span className="text-xs text-[#8E8279] line-through">{formatINR(featured.mrp)}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#F5D6D2] text-[#8F3530] text-[10px] font-bold">
                    {featured.discountPercent}% OFF
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(featured)}
                  className="lxfx-btn-sheen px-5 py-2.5 rounded-[6px] bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold hover:bg-[#4A2530] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Add to Bag
                </button>
              </div>
            </div>
          </div>
        )}

        {/* BENTO TILES 2–5: Compact Grid on Right (7 cols split into 2 rows) */}
        {[second, third, fourth, fifth].filter(Boolean).map((p, idx) => (
          <div
            key={p.id}
            style={{ animationDelay: `${(idx + 1) * 70}ms` }}
            className={`lxfx-card-enter group bg-[#FFF0F3] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#EAE0D7] hover:border-[#E4A8B7] hover:shadow-md transition-all duration-300 flex flex-col justify-between ${
              idx === 0 || idx === 3 ? "lg:col-span-4" : "lg:col-span-3"
            }`}
          >
            <div className="relative aspect-[4/3.6] bg-transparent overflow-hidden">
              <Link href={`/products/${p.slug}`} className="block w-full h-full">
                <AnimatedImage
                  src={p.image}
                  alt={p.name}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover group-hover:scale-105"
                />
              </Link>
              <WishlistHeartButton
                wishlisted={isWishlisted(p.id)}
                onToggle={() => toggleWishlist(p)}
                productName={p.name}
                className="absolute top-3 right-3 z-10"
                iconClassName="w-4 h-4"
              />
            </div>
            <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#B85D76] font-semibold">
                  {p.size}
                </p>
                <Link href={`/products/${p.slug}`}>
                  <h3 className="text-xs sm:text-sm font-semibold text-[#2B161C] leading-snug mt-0.5 line-clamp-2 hover:text-[#B85D76]">
                    {p.name}
                  </h3>
                </Link>
                <div className="flex items-center gap-1 mt-1.5 text-[11px]">
                  <Star className="w-3 h-3 fill-[#D48A3B] text-[#D48A3B]" />
                  <span className="font-medium">{p.rating.toFixed(1)}</span>
                  <span className="text-[#8E8279]">({p.reviewCount})</span>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#F3C8D2]">
                <div className="flex items-center flex-wrap gap-1.5 mb-2">
                  <span className="text-sm font-bold text-[#2B161C]">{formatINR(p.price)}</span>
                  <span className="text-[11px] text-[#8E8279] line-through">{formatINR(p.mrp)}</span>
                  <span className="ml-auto px-1.5 py-0.5 rounded-full bg-[#F5D6D2] text-[#8F3530] text-[9px] font-bold">
                    {p.discountPercent}% OFF
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(p)}
                  className="lxfx-btn-sheen w-full py-2 rounded-[6px] bg-[#2B161C] text-[#FFF7F8] text-[11px] font-medium hover:bg-[#4A2530] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3 h-3" /> Add to Bag
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* BENTO TILE 6: Wide Horizontal Editorial Spotlight Banner (spans full 12 cols) */}
        {sixth && (
          <div className="lxfx-card-enter col-span-2 lg:col-span-12 group bg-gradient-to-r from-[#FFF0F3] via-[#EFE5DC] to-[#FFF0F3] rounded-3xl border border-[#F3C8D2] overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center">
            <div className="relative md:col-span-4 lg:col-span-3 aspect-[16/10] md:aspect-auto md:h-full bg-transparent overflow-hidden">
              <Link href={`/products/${sixth.slug}`} className="block w-full h-full">
                <AnimatedImage
                  src={sixth.image}
                  alt={sixth.name}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover group-hover:scale-105"
                />
              </Link>
              <WishlistHeartButton
                wishlisted={isWishlisted(sixth.id)}
                onToggle={() => toggleWishlist(sixth)}
                productName={sixth.name}
                className="absolute top-3 right-3 z-10"
                iconClassName="w-4 h-4"
              />
            </div>
            <div className="md:col-span-8 lg:col-span-9 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1.5 max-w-xl">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
                  SCALP CARE HERO • {sixth.size}
                </span>
                <Link href={`/products/${sixth.slug}`}>
                  <h3 className="font-editorial text-2xl sm:text-3xl text-[#2B161C] hover:text-[#B85D76]">
                    {sixth.name}
                  </h3>
                </Link>
                <p className="text-xs sm:text-sm text-[#664650] line-clamp-2">
                  {sixth.description}
                </p>
              </div>
              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-[#2B161C]">{formatINR(sixth.price)}</span>
                  <span className="text-xs text-[#8E8279] line-through">{formatINR(sixth.mrp)}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#F5D6D2] text-[#8F3530] text-[10px] font-bold">
                    {sixth.discountPercent}% OFF
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(sixth)}
                  className="lxfx-btn-sheen px-6 py-2.5 rounded-[6px] bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold hover:bg-[#4A2530] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Add to Bag
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
