"use client";

import React from "react";
import Link from "next/link";
import {
  Star,
  ShoppingBag,
  Check,
  AlertTriangle,
  Sun,
  Moon,
  ChevronRight,
  Package,
  Leaf,
  FlaskConical,
  Truck,
  ShieldCheck,
} from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { formatINR } from "@/lib/types";
import { useProductDetailViewModel } from "@/viewmodels/useProductDetailViewModel";
import { ProductCard } from "./ProductCard";
import { ProductReviewsSection } from "./ProductReviewsSection";
import { AnimatedImage } from "./AnimatedImage";
import { WishlistHeartButton } from "./WishlistHeartButton";

export function ProductDetailClient({
  product,
  upsells,
}: {
  product: ProductDTO;
  upsells: ProductDTO[];
}) {
  const vm = useProductDetailViewModel(product);

  return (
    <div>
      {/* Professional Full-Width Breadcrumb Strip Directly Under Topbar */}
      <div className="relative z-20 w-full bg-[#FFF0F3] border-b border-[#F3C8D2]">
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#8A626D] flex-wrap"
          >
            <Link href="/" className="hover:text-[#2B161C] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <Link
              href={`/collections?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#2B161C] transition-colors"
            >
              {product.category}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-[#2B161C] font-semibold">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12">

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Image Showcase + Clinical Guarantee Strip (Zero Empty Space) */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="aspect-square rounded-[12px] bg-transparent overflow-hidden flex items-center justify-center p-4 lxfx-card-enter">
            <AnimatedImage
              src={product.image}
              alt={product.name}
              priority
              containerClassName="w-full h-full rounded-[8px]"
              className="w-full h-full object-contain rounded-[8px]"
            />
          </div>

          {/* Clinical Guarantee Bento Strip */}
          <div
            style={{ animationDelay: "120ms" }}
            className="lxfx-card-enter grid grid-cols-2 sm:grid-cols-4 gap-2.5"
          >
            {[
              { icon: Leaf, label: "Clean Formula" },
              { icon: FlaskConical, label: "Clinically Tested" },
              { icon: Truck, label: "Pan-India Delivery" },
              { icon: ShieldCheck, label: "100% Authentic" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bg-[#FFF0F3] border border-[#F5D0D8] rounded-2xl p-3 flex flex-col items-center text-center gap-1.5"
                >
                  <Icon className="w-4 h-4 text-[#B85D76]" />
                  <span className="text-[11px] font-medium text-[#2C2623]">{item.label}</span>
                </div>
              );
            })}
          </div>

          {product.comboItems.length > 0 && (
            <div
              style={{ animationDelay: "180ms" }}
              className="lxfx-card-enter bg-[#FFF0F3] rounded-2xl p-5 border border-[#F5D0D8]"
            >
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B85D76] flex items-center gap-1.5 mb-3">
                <Package className="w-4 h-4" /> What&apos;s Inside This Combo ({product.comboItems.length} Items)
              </h3>
              <ul className="space-y-3">
                {product.comboItems.map((item, i) => (
                  <li key={item.name} className="flex items-start gap-3 text-xs">
                    <span className="w-5 h-5 rounded-full bg-[#2B161C] text-[#FFF7F8] flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-[#2B161C]">
                        {item.name}{" "}
                        {item.size ? (
                          <span className="text-[#8A626D] font-normal">({item.size})</span>
                        ) : null}
                      </p>
                      <p className="text-[#75525C] mt-0.5">{item.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Purchase & Clinical Info with Staggered Text Reveal */}
        <div className="lg:col-span-6 space-y-6">
          <div className="lxfx-text-reveal" style={{ animationDelay: "60ms" }}>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
              LXFX • {product.category}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl text-[#2B161C] mt-1 leading-tight">
              {product.name}
            </h1>
            {product.subtitle && (
              <p className="text-sm text-[#75525C] mt-1">{product.subtitle}</p>
            )}

            <div className="flex items-center gap-2 mt-3">
              <div className="flex text-[#D48A3B]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="text-sm font-semibold">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-[#8E8279]">({product.reviewCount} verified reviews)</span>
            </div>

            <div className="flex items-baseline gap-3 mt-5">
              <span className="text-3xl font-bold text-[#2B161C]">
                {formatINR(vm.variant.price)}
              </span>
              {vm.variant.mrp > vm.variant.price && (
                <>
                  <span className="text-base text-[#8E8279] line-through">
                    {formatINR(vm.variant.mrp)}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#F5D6D2] text-[#8F3530] text-xs font-bold">
                    {product.discountPercent}% OFF
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-[#8A626D] mt-1">
              Inclusive of all taxes • Shipping calculated by PIN code at checkout
            </p>
          </div>

          <p
            className="text-sm text-[#593A43] leading-relaxed lxfx-text-reveal"
            style={{ animationDelay: "120ms" }}
          >
            {product.description}
          </p>

          {/* Claims Badges */}
          <div
            className="flex flex-wrap gap-2 lxfx-text-reveal"
            style={{ animationDelay: "160ms" }}
          >
            {product.claims.map((c) => (
              <span
                key={c}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF0F3] border border-[#F3C8D2] text-xs font-medium text-[#2C2623]"
              >
                <Check className="w-3.5 h-3.5 text-[#B85D76]" /> {c}
              </span>
            ))}
          </div>

          {/* Variant Selector */}
          {product.variants.length > 0 && (
            <div className="lxfx-text-reveal" style={{ animationDelay: "200ms" }}>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#75525C] mb-2">
                Select Size / Option
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => vm.setSelectedVariantIdx(idx)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                      vm.selectedVariantIdx === idx
                        ? "bg-[#2B161C] text-[#FFF7F8] border-[#2B161C]"
                        : "bg-[#FFF0F3] text-[#2B161C] border-[#EBBAC6] hover:border-[#B85D76]"
                    }`}
                  >
                    {v.label} — {formatINR(v.price)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Add to Bag Row */}
          <div
            className="flex items-center gap-3 pt-2 lxfx-text-reveal"
            style={{ animationDelay: "240ms" }}
          >
            <div className="flex items-center border border-[#EBBAC6] rounded-full bg-[#FFF0F3]">
              <button
                type="button"
                onClick={vm.decrementQty}
                className="px-3.5 py-3 text-sm font-semibold hover:bg-[#EAE0D7] rounded-l-full"
              >
                −
              </button>
              <span className="px-3 text-sm font-semibold">{vm.qty}</span>
              <button
                type="button"
                onClick={vm.incrementQty}
                className="px-3.5 py-3 text-sm font-semibold hover:bg-[#EAE0D7] rounded-r-full"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={vm.handleAddToBag}
              className="flex-1 py-3.5 px-6 rounded-[6px] bg-[#2B161C] text-[#FFF7F8] text-sm font-semibold hover:bg-[#4A2530] disabled:opacity-40 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {product.stock <= 0
                ? "Out of Stock"
                : `Add to Bag — ${formatINR(vm.variant.price * vm.qty)}`}
            </button>

            <WishlistHeartButton
              wishlisted={vm.wishlisted}
              onToggle={vm.handleToggleWishlist}
              productName={product.name}
              iconClassName="w-6 h-6"
            />
          </div>

          {/* Ideal For Card */}
          <div
            className="bg-[#FFF0F3] rounded-2xl p-5 border border-[#F5D0D8] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs lxfx-text-reveal"
            style={{ animationDelay: "280ms" }}
          >
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#B85D76] font-semibold">
                Skin / Hair Type
              </p>
              <p className="font-medium text-[#2B161C] mt-1">
                {product.skinHairTypes.join(", ")}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#B85D76] font-semibold">
                Suitable For
              </p>
              <p className="font-medium text-[#2B161C] mt-1">{product.suitableFor}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#B85D76] font-semibold">
                Targets Concerns
              </p>
              <p className="font-medium text-[#2B161C] mt-1">
                {product.concerns.join(", ")}
              </p>
            </div>
          </div>

          {/* Structured Tabs */}
          <div
            className="border border-[#F3C8D2] rounded-2xl overflow-hidden bg-[#FFF7F8] lxfx-text-reveal"
            style={{ animationDelay: "320ms" }}
          >
            <div className="flex border-b border-[#F3C8D2] bg-[#FFF0F3] overflow-x-auto">
              {[
                { id: "ingredients", label: "Key Ingredients" },
                { id: "benefits", label: "Benefits" },
                { id: "usage", label: "How to Use" },
                { id: "when", label: "When to Use" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => vm.setActiveTab(t.id as typeof vm.activeTab)}
                  className={`px-4 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                    vm.activeTab === t.id
                      ? "border-[#2B161C] text-[#2B161C] bg-[#FFF7F8]"
                      : "border-transparent text-[#75525C] hover:text-[#2B161C]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-5 text-xs sm:text-sm text-[#593A43] leading-relaxed">
              {vm.activeTab === "ingredients" && (
                <ul className="space-y-3">
                  {product.ingredients.map((ing) => (
                    <li key={ing.name} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B85D76] shrink-0 mt-2" />
                      <div>
                        <strong className="text-[#2B161C]">{ing.name}:</strong>{" "}
                        <span>{ing.role}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {vm.activeTab === "benefits" && (
                <ul className="space-y-2.5">
                  {product.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#4A2530] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {vm.activeTab === "usage" && (
                <p className="whitespace-pre-line">{product.howToUse}</p>
              )}

              {vm.activeTab === "when" && (
                <div className="flex items-start gap-3">
                  <div className="flex gap-1 text-[#B85D76] shrink-0 mt-0.5">
                    <Sun className="w-4 h-4" />
                    <Moon className="w-4 h-4" />
                  </div>
                  <p>{product.whenToUse}</p>
                </div>
              )}
            </div>
          </div>

          {product.precautions && (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FDF4EC] border border-[#ECCFB5] text-xs text-[#6B4423]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B56527]" />
              <div>
                <p className="font-semibold mb-0.5">Precautions & Patch-Test Guidance</p>
                <p className="leading-relaxed">{product.precautions}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Per-Product Customer Reviews & Submission Form */}
      <ProductReviewsSection
        productId={product.id}
        productName={product.name}
        initialRating={product.rating}
        initialReviewCount={product.reviewCount}
      />

      {/* Complete the Ritual Upsells (2-col on mobile) */}
      {upsells.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#F3C8D2]">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
                Complete the Ritual
              </p>
              <h2 className="font-editorial text-3xl text-[#2B161C] mt-1">
                Pairs Beautifully With
              </h2>
            </div>
            <Link
              href="/collections?category=Face+Care+Combos"
              className="text-xs font-semibold text-[#2B161C] hover:text-[#B85D76]"
            >
              View All Combos →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {upsells.map((u, idx) => (
              <ProductCard key={u.id} product={u} index={idx} />
            ))}
          </div>
        </section>
      )}
      </div>
    </div>
  );
}
