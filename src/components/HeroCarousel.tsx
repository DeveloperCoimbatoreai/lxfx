"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useHeroViewModel, type HeroSlide } from "@/viewmodels/useHeroViewModel";
import { AnimatedImage } from "./AnimatedImage";

export function HeroCarousel({ cmsSlides }: { cmsSlides?: HeroSlide[] }) {
  const vm = useHeroViewModel(6500);
  const slides = cmsSlides && cmsSlides.length > 0 ? cmsSlides : vm.slides;
  const activeIndex = vm.activeIndex % slides.length;
  const { goTo, setPaused, onTouchStart, onTouchEnd } = vm;

  const parallaxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY || 0, 600);
        if (parallaxRef.current) {
          parallaxRef.current.style.transform = `translate3d(0, ${y * 0.14}px, 0)`;
        }
        rafId = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      className="relative w-full overflow-hidden bg-[#FFE0E6]"
      style={{ perspective: "1500px" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-label="Featured LXFX Cosmetics campaigns"
    >
      {/* 3D Depth Stage */}
      <div className="relative w-full min-h-[430px] sm:min-h-[500px] lg:min-h-[560px] xl:min-h-[620px] 2xl:min-h-[660px]">
        {slides.map((slide, idx) => {
          const offset = idx - activeIndex;
          const isActive = idx === activeIndex;
          const transformStyle = isActive
            ? "translate3d(0%, 0, 0px) rotateY(0deg) scale(1)"
            : offset < 0
              ? "translate3d(-100%, 0, -140px) rotateY(16deg) scale(0.92)"
              : "translate3d(100%, 0, -140px) rotateY(-16deg) scale(0.92)";

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              style={{
                transform: transformStyle,
                transformStyle: "preserve-3d",
              }}
              className={`absolute inset-0 w-full h-full flex items-center will-change-transform transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive
                  ? "opacity-100 z-10 pointer-events-auto"
                  : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              {/* Full-bleed Studio Banner with Mobile-Safe Non-Cropping Framing */}
              <div
                ref={isActive ? parallaxRef : undefined}
                className="absolute -top-12 sm:-top-24 inset-x-0 bottom-0 overflow-hidden will-change-transform bg-[#F3E7DC]"
              >
                <AnimatedImage
                  src={slide.image}
                  alt={`${slide.headlineLine1} ${slide.headlineLine2}`}
                  priority={idx === 0}
                  containerClassName="w-full h-full"
                  className={`w-full h-full object-contain sm:object-cover object-right sm:${slide.objectPosition} transition-transform duration-[6500ms] ease-out ${
                    isActive ? "sm:scale-105" : "scale-100"
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#F3E7DC]/92 via-[#F3E7DC]/55 to-transparent lg:from-[#F3E7DC]/45 lg:via-transparent lg:to-transparent" />
              </div>

              {/* Line-by-Line Choreographed Editorial Text Overlay */}
              <div className="relative z-10 w-full max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-16">
                <div
                  key={`${slide.id}-${isActive ? "active" : "idle"}`}
                  className="max-w-lg lg:max-w-xl space-y-4 sm:space-y-5"
                >
                  <div
                    style={{ animationDelay: "120ms" }}
                    className={`flex items-center gap-3 ${isActive ? "lxfx-text-reveal" : "opacity-0"}`}
                  >
                    <span className="text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#5C4E43] font-semibold">
                      {slide.eyebrow}
                    </span>
                    <span className="h-px w-12 bg-[#A9927E]" />
                  </div>

                  <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[66px] xl:text-[72px] leading-[1.04] font-medium text-[#2B161C]">
                    <span
                      style={{ animationDelay: "280ms" }}
                      className={`block ${isActive ? "lxfx-text-reveal" : "opacity-0"}`}
                    >
                      {slide.headlineLine1}
                    </span>
                    <span
                      style={{ animationDelay: "460ms" }}
                      className={`block ${isActive ? "lxfx-text-reveal" : "opacity-0"}`}
                    >
                      {slide.headlineLine2}
                    </span>
                  </h1>

                  <p
                    style={{ animationDelay: "640ms" }}
                    className={`text-sm sm:text-base lg:text-lg text-[#4A4039] max-w-md leading-relaxed ${
                      isActive ? "lxfx-text-reveal" : "opacity-0"
                    }`}
                  >
                    {slide.subcopy}
                  </p>

                  <div
                    style={{ animationDelay: "820ms" }}
                    className={`flex flex-wrap items-center gap-3 pt-2 ${
                      isActive ? "lxfx-text-reveal" : "opacity-0"
                    }`}
                  >
                    <Link
                      href={slide.primaryCta.href}
                      className="lxfx-btn-sheen inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-[6px] bg-[#2B161C] text-[#FFF7F8] text-xs sm:text-sm font-medium hover:bg-[#4A2530] transition-all shadow-md"
                    >
                      {slide.primaryCta.label} <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href={slide.secondaryCta.href}
                      className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-[6px] bg-[#FFF7F8]/85 backdrop-blur-xs border border-[#E6B0BE] text-[#2B161C] text-xs sm:text-sm font-medium hover:bg-white transition-all"
                    >
                      {slide.secondaryCta.label}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Slide Indicator Pills */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-[#FFF7F8]/80 backdrop-blur-xs px-3 py-1.5 rounded-full border border-[#EFC0CB] shadow-sm">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => goTo(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
              activeIndex === idx ? "w-7 bg-[#2B161C]" : "w-2 bg-[#B5A18F] hover:bg-[#6B5D52]"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
