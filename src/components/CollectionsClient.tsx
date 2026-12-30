"use client";

import React from "react";
import Link from "next/link";
import { SlidersHorizontal, X, Search, ShieldCheck, Tag, ChevronDown } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { useCollectionsViewModel } from "@/viewmodels/useCollectionsViewModel";
import { ProductCard } from "./ProductCard";
import { CollectionsDoodlesBg } from "./CollectionsDoodlesBg";

const CATEGORIES = [
  "All",
  "Skincare",
  "Body Care",
  "Lip & Wellness",
  "Hair Care",
  "Face Care Combos",
  "Hair Care Combos",
];

const SKIN_CONCERNS = [
  "Acne",
  "Pigmentation",
  "Tanning",
  "Dryness",
  "Dullness",
  "Dark spots",
  "Sun protection",
  "Blackheads",
];

const HAIR_CONCERNS = [
  "Hair fall",
  "Frizz",
  "Dandruff",
  "Weak roots",
  "Scalp buildup",
];

const CLAIMS = [
  "Clinically tested",
  "Sulphate-free",
  "Silicones-free",
  "Paraben-free",
  "pH Balanced",
];

const SKIN_HAIR_TYPES = ["Oily", "Dry", "Combination", "Normal", "Sensitive", "All Hair Types"];

export interface RefineOptionsConfig {
  skinConcerns: string[];
  hairConcerns: string[];
  skinTypes: string[];
  claims: string[];
}

export function CollectionsClient({
  initialProducts,
  initialCategory,
  initialConcern,
  initialQuery,
  refineOptions,
}: {
  initialProducts: ProductDTO[];
  initialCategory: string;
  initialConcern: string;
  initialQuery: string;
  refineOptions?: RefineOptionsConfig;
}) {
  const skinConcernsList = refineOptions?.skinConcerns?.length ? refineOptions.skinConcerns : SKIN_CONCERNS;
  const hairConcernsList = refineOptions?.hairConcerns?.length ? refineOptions.hairConcerns : HAIR_CONCERNS;
  const skinTypesList = refineOptions?.skinTypes?.length ? refineOptions.skinTypes : SKIN_HAIR_TYPES;
  const claimsList = refineOptions?.claims?.length ? refineOptions.claims : CLAIMS;
  const vm = useCollectionsViewModel(
    initialProducts,
    initialCategory,
    initialConcern,
    initialQuery
  );

  const headingTitle =
    vm.categories.length === 0
      ? "All Formulations & Rituals"
      : vm.categories.length === 1
        ? vm.categories[0]
        : `${vm.categories.length} Selected Categories`;

  return (
    <div className="relative max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12">
      <CollectionsDoodlesBg />
      <div className="relative z-10">
        {/* Header */}
        <div className="relative z-20 bg-[#FFF7F8] -mx-4 sm:-mx-6 lg:-mx-10 xl:-mx-12 px-4 sm:px-6 lg:px-10 xl:px-12 pt-2 pb-6 border-b border-[#F3C8D2] flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="lxfx-text-reveal">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
              LXFX Collection
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl text-[#2B161C] mt-1">
              {headingTitle}
            </h1>
            <p className="text-xs sm:text-sm text-[#75525C] mt-1">
              Showing {vm.filteredProducts.length} clinically crafted products
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="relative flex-1 sm:flex-none">
              <Search className="w-4 h-4 text-[#8E8279] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={vm.query}
                onChange={(e) => vm.setQuery(e.target.value)}
                placeholder="Filter by name or active..."
                className="pl-9 pr-4 py-2 rounded-[6px] bg-[#FFF0F3] border border-[#EFC0CB] text-xs w-full sm:w-56 focus:outline-none focus:border-[#B85D76]"
              />
            </div>
            <div className="relative">
              <select
                value={vm.sort}
                onChange={(e) => vm.setSort(e.target.value as typeof vm.sort)}
                aria-label="Sort products"
                className="appearance-none pl-4 pr-9 py-2 rounded-[6px] bg-[#FFF0F3] border border-[#EFC0CB] text-xs font-medium text-[#2B161C] focus:outline-none focus:border-[#B85D76] cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="new-arrivals">New Arrivals</option>
                <option value="best-sellers">Best Sellers</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
              <ChevronDown className="pointer-events-none w-3.5 h-3.5 text-[#664650] absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
            <button
              type="button"
              onClick={() => vm.setMobileFiltersOpen(!vm.mobileFiltersOpen)}
              className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#2B161C] text-[#FFF7F8] text-xs font-medium"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
              {vm.activeFilterCount > 0 ? ` (${vm.activeFilterCount})` : ""}
            </button>
          </div>
        </div>

        {/* Multi-Select Category Tags */}
        <div className="relative z-20 flex items-center gap-2 overflow-x-auto py-4">
          {CATEGORIES.map((cat) => {
            const active =
              cat === "All" ? vm.categories.length === 0 : vm.categories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => vm.toggleCategory(cat)}
                className={`px-4 py-2 rounded-[6px] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-[#2B161C] text-[#FFF7F8]"
                    : "bg-[#FFF0F3] text-[#593A43] border border-[#F3C8D2] hover:border-[#B85D76]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Main Grid with Sticky Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mt-3 items-start">
          <aside
            className={`lg:col-span-3 lg:sticky lg:top-24 space-y-5 ${
              vm.mobileFiltersOpen ? "block" : "hidden lg:block"
            }`}
          >
            <div className="bg-[#FFF0F3] rounded-[8px] p-5 border border-[#F5D0D8] space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2B161C]">
                  Refine By (Multi-Select)
                </h2>
                {vm.activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={vm.clearAll}
                    className="text-[11px] text-[#B85D76] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3 h-3" /> Clear ({vm.activeFilterCount})
                  </button>
                )}
              </div>

              {/* Separated Skin Concerns */}
              <div>
                <h3 className="text-xs font-semibold text-[#2C2623] mb-2">Skin Concerns</h3>
                <div className="flex flex-wrap gap-1.5">
                  {skinConcernsList.map((c) => {
                    const selected = vm.concerns.some((x) => x.toLowerCase() === c.toLowerCase());
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => vm.toggleConcern(c)}
                        className={`px-2.5 py-1 rounded-[6px] text-[11px] transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#2B161C] text-white"
                            : "bg-[#FFF7F8] text-[#664650] border border-[#F3C8D2] hover:border-[#B85D76]"
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Separated Hair Concerns */}
              <div>
                <h3 className="text-xs font-semibold text-[#2C2623] mb-2">Hair &amp; Scalp Concerns</h3>
                <div className="flex flex-wrap gap-1.5">
                  {hairConcernsList.map((c) => {
                    const selected = vm.concerns.some((x) => x.toLowerCase() === c.toLowerCase());
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => vm.toggleConcern(c)}
                        className={`px-2.5 py-1 rounded-[6px] text-[11px] transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#2B161C] text-white"
                            : "bg-[#FFF7F8] text-[#664650] border border-[#F3C8D2] hover:border-[#B85D76]"
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Skin / Hair Type */}
              <div>
                <h3 className="text-xs font-semibold text-[#2C2623] mb-2">Skin / Hair Type</h3>
                <div className="flex flex-wrap gap-1.5">
                  {skinTypesList.map((t) => {
                    const selected = vm.skinTypes.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => vm.toggleSkinType(t)}
                        className={`px-2.5 py-1 rounded-[6px] text-[11px] transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#2B161C] text-white"
                            : "bg-[#FFF7F8] text-[#664650] border border-[#F3C8D2] hover:border-[#B85D76]"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Formulation Claims */}
              <div>
                <h3 className="text-xs font-semibold text-[#2C2623] mb-2">Formulation Claims</h3>
                <div className="space-y-1.5">
                  {claimsList.map((cl) => (
                    <label
                      key={cl}
                      className="flex items-center gap-2 text-xs text-[#593A43] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={vm.claims.includes(cl)}
                        onChange={() => vm.toggleClaim(cl)}
                        className="accent-[#2B161C] rounded"
                      />
                      {cl}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Ritual Promo Card */}
            <div className="bg-gradient-to-br from-[#2B161C] to-[#42202A] text-[#FFF7F8] rounded-[8px] p-5 space-y-3.5 shadow-sm">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#F5B8C8] font-semibold">
                LXFX Ritual Offer
              </p>
              <h3 className="font-editorial text-2xl leading-snug">
                Extra 10% Off Your First Ritual
              </h3>
              <p className="text-xs text-[#CFC3B9] leading-relaxed">
                Use code <strong className="text-white">GLOW10</strong> at checkout or save up to ₹398 on our curated Face &amp; Hair Combos.
              </p>
              <div className="pt-2 space-y-2 border-t border-white/10 text-[11px] text-[#E6DDD5]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#F5B8C8]" /> Clinically tested actives
                </div>
                <div className="flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5 text-[#F5B8C8]" /> Save up to 22% on combos
                </div>
              </div>
              <Link
                href="/collections?category=Face+Care+Combos"
                className="block text-center mt-2 py-2.5 rounded-[6px] bg-[#FFF7F8] text-[#2B161C] text-xs font-semibold hover:bg-[#FFE0E6] transition-colors"
              >
                Explore Ritual Combos →
              </Link>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {vm.filteredProducts.length === 0 ? (
              <div className="bg-[#FFF0F3] rounded-[8px] p-12 text-center border border-[#F5D0D8]">
                <h3 className="font-editorial text-2xl text-[#2B161C]">No matching products</h3>
                <p className="text-xs text-[#75525C] mt-1">
                  Try clearing one of your active filters to see more LXFX formulas.
                </p>
                <button
                  type="button"
                  onClick={vm.clearAll}
                  className="mt-4 px-5 py-2 rounded-[6px] bg-[#2B161C] text-[#FFF7F8] text-xs font-medium cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-5">
                {vm.filteredProducts.map((product, idx) => (
                  <ProductCard key={product.id} product={product} index={idx} variant="glass" />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
