import React from "react";
import Link from "next/link";
import { ArrowRight, Leaf, FlaskConical, Truck, ShieldCheck } from "lucide-react";
import { getHomeDataCached } from "@/lib/cache";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/ProductCard";
import { AnimatedImage } from "@/components/AnimatedImage";
import { HeroCarousel } from "@/components/HeroCarousel";
import { BentoBestSellers } from "@/components/BentoBestSellers";
import { ScrollReveal } from "@/components/ScrollReveal";
import { StudioFloatingButton } from "@/components/StudioFloatingButton";
import { ShopByProblem } from "@/components/ShopByProblem";

export const revalidate = 120;

const CATEGORIES = [
  {
    name: "Skincare",
    sub: "Hydrate • Repair • Glow",
    href: "/collections?category=Skincare",
    image: "/images/categories/skincare.jpg",
    objectPos: "object-right",
  },
  {
    name: "Lipcare & Wellness",
    sub: "Nourish • Glow • Care",
    href: "/collections?category=Lip+%26+Wellness",
    image: "/images/categories/makeup.jpg",
    objectPos: "object-right",
  },
  {
    name: "Haircare",
    sub: "Nourish • Strengthen • Care",
    href: "/collections?category=Hair+Care",
    image: "/images/categories/haircare.jpg",
    objectPos: "object-[46%_center]",
  },
  {
    name: "Body Care",
    sub: "Refresh • Rejuvenate • Care",
    href: "/collections?category=Body+Care",
    image: "/images/categories/bodycare.jpg",
    objectPos: "object-right",
  },
];

export default async function HomePage() {
  const [{ bestSellers, featuredCombos }, heroBlocks] = await Promise.all([
    getHomeDataCached(),
    prisma.homepageBlock.findMany({
      where: { sectionKey: "HERO_SLIDE", isVisible: true, status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  const cmsHeroSlides = heroBlocks
    .filter((b) => b.image && b.image.trim().length > 0)
    .map((b) => {
      const words = b.title.trim().split(" ");
      const mid = Math.ceil(words.length / 2);
      const img = b.image!.startsWith("/images/uploads/")
        ? b.image!.replace("/images/uploads/", "/api/uploads/")
        : b.image!;
      return {
        id: b.id,
        eyebrow: b.eyebrow || "BEAUTY • SCIENCE • YOU",
        headlineLine1: words.slice(0, mid).join(" "),
        headlineLine2: words.slice(mid).join(" ") || "",
        subcopy: b.subtitle || "Premium skincare for a naturally radiant you.",
        primaryCta: {
          label: b.ctaLabel || "Shop Skincare",
          href: b.ctaHref || "/collections?category=Skincare",
        },
        secondaryCta: {
          label: "Explore Combos",
          href: "/collections?category=Face+Care+Combos",
        },
        image: img,
        objectPosition: "object-center",
      };
    });

  return (
    <div className="bg-[#FFF7F8]">
      {/* ================= HERO SLIDING CAROUSEL ================= */}
      <HeroCarousel cmsSlides={cmsHeroSlides} />

      {/* ================= 4-COLUMN FULL-BLEED EDITORIAL CATEGORY CARDS ================= */}
      <section className="max-w-[1560px] 2xl:max-w-[1720px] mx-auto px-3 sm:px-5 lg:px-6 pt-4 pb-8 sm:pt-5 sm:pb-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {CATEGORIES.map((cat, idx) => (
            <ScrollReveal key={cat.name} delayMs={idx * 110}>
              <Link
                href={cat.href}
                className="group relative overflow-hidden rounded-[12px] min-h-[128px] sm:min-h-[148px] flex items-center border border-[#E8DCE0] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
              >
                {/* Full-bleed studio background image */}
                <div className="absolute inset-0">
                  <AnimatedImage
                    src={cat.image}
                    alt={cat.name}
                    containerClassName="w-full h-full"
                    className={`w-full h-full object-cover ${cat.objectPos} group-hover:scale-105 transition-transform duration-700`}
                  />
                  {/* Smooth feathered gradient (especially blends Body Care seam seamlessly) */}
                  <div
                    className={`absolute inset-0 ${
                      cat.name === "Body Care"
                        ? "bg-gradient-to-r from-[#EFE9E1] via-[#EFE9E1]/95 via-[48%] to-transparent"
                        : "bg-gradient-to-r from-[#FAF5F0]/70 via-[#FAF5F0]/22 to-transparent"
                    }`}
                  />
                </div>

                {/* Editorial Left Copy */}
                <div className="relative z-10 p-4 sm:p-5 pr-12">
                  <h2 className="font-editorial text-xl sm:text-[26px] font-semibold text-[#1C1917] leading-tight">
                    {cat.name}
                  </h2>
                  <p className="text-[10px] sm:text-[11px] text-[#4A413B] mt-1 font-medium">
                    {cat.sub}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#1C1917] mt-3 group-hover:translate-x-1 transition-transform">
                    Explore <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ================= SHOP BY PROBLEM (DUAL-ROW SLOW MARQUEE) ================= */}
      <ShopByProblem />

      {/* ================= BENTO BOX BEST SELLERS ("LOVED BY YOUR SKIN") ================= */}
      <BentoBestSellers products={bestSellers} />

      {/* ================= CURATED RITUAL COMBOS SPOTLIGHT ================= */}
      <section className="bg-[#FFF0F3] border-y border-[#F5D0D8] py-12 sm:py-16">
        <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="w-full sm:w-auto">
              <ScrollReveal delayMs={0}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] uppercase tracking-[0.24em] text-[#B85D76] font-semibold block">
                    Curated Sets • Save up to ₹398
                  </span>
                  <Link
                    href="/collections?category=Face+Care+Combos"
                    className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#2B161C]/85 backdrop-blur-md text-[#FFF7F8] text-[11px] font-medium shrink-0"
                  >
                    Explore <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </ScrollReveal>
              <ScrollReveal delayMs={160}>
                <h2 className="font-editorial text-3xl sm:text-4xl text-[#2B161C] mt-1">
                  Complete Face & Hair Rituals
                </h2>
              </ScrollReveal>
            </div>
            <ScrollReveal delayMs={280}>
              <div className="flex gap-4">
                <Link
                  href="/collections?category=Face+Care+Combos"
                  className="text-xs font-semibold text-[#2B161C] hover:text-[#B85D76] underline underline-offset-4"
                >
                  17 Face Combos →
                </Link>
                <Link
                  href="/collections?category=Hair+Combos"
                  className="text-xs font-semibold text-[#2B161C] hover:text-[#B85D76] underline underline-offset-4"
                >
                  8 Hair Combos →
                </Link>
              </div>
            </ScrollReveal>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {featuredCombos.map((combo, idx) => (
              <ProductCard key={combo.id} product={combo} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* ================= THE BEAUTY RITUAL & TRUST STRIP (MATCHING BG + 90% OPACITY GRADIENT) ================= */}
      <section className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-6 sm:py-8">
        <div className="relative rounded-2xl overflow-hidden border border-[#F3C8D2] shadow-sm">
          {/* Background Spa Image */}
          <img
            src="/images/hero/ritual-bg.jpg"
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-right"
          />
          {/* 90% Opacity Rose-Ivory Gradient for Crisp Text Legibility */}
          <div className="relative z-10 bg-gradient-to-r from-[#FFF0F3]/94 via-[#FFF0F3]/90 to-[#FFF7F8]/88 backdrop-blur-[2px] px-6 py-7 sm:px-8 sm:py-8 lg:px-10 lg:py-9 flex flex-col lg:flex-row items-center justify-between gap-7">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 lg:max-w-md">
            <div>
              <ScrollReveal delayMs={0}>
                <h2 className="font-editorial text-3xl sm:text-4xl text-[#2B161C]">
                  The Beauty Ritual
                </h2>
              </ScrollReveal>
              <ScrollReveal delayMs={180}>
                <p className="text-xs sm:text-sm text-[#75525C] mt-1">
                  Simple steps. Lasting results.
                </p>
              </ScrollReveal>
              <ScrollReveal delayMs={320}>
                <Link
                  href="/collections?category=Face+Care+Combos"
                  className="lxfx-btn-sheen mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-medium hover:bg-[#4A2530] transition-colors"
                >
                  Explore All Routines <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </ScrollReveal>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 lg:gap-7 flex-1 w-full lg:border-l lg:border-[#EFC0CB] lg:pl-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FFF7F8] border border-[#F3C8D2] flex items-center justify-center shrink-0">
                <Leaf className="w-4 h-4 text-[#4A2530]" />
              </div>
              <span className="text-xs font-medium text-[#2C2623] leading-snug">
                Clean & Safe Formulations
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FFF7F8] border border-[#F3C8D2] flex items-center justify-center shrink-0">
                <FlaskConical className="w-4 h-4 text-[#4A2530]" />
              </div>
              <span className="text-xs font-medium text-[#2C2623] leading-snug">
                Dermatologically Tested
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FFF7F8] border border-[#F3C8D2] flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4 text-[#4A2530]" />
              </div>
              <span className="text-xs font-medium text-[#2C2623] leading-snug">
                Pan-India PIN Delivery
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FFF7F8] border border-[#F3C8D2] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#4A2530]" />
              </div>
              <span className="text-xs font-medium text-[#2C2623] leading-snug">
                Secure Payments
              </span>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* Bottom-Trailing Floating AI Studio Glow Trigger */}
      <StudioFloatingButton />
    </div>
  );
}
