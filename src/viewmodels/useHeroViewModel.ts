"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export interface HeroSlide {
  id: string;
  eyebrow: string;
  headlineLine1: string;
  headlineLine2: string;
  subcopy: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: string;
  objectPosition: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "element",
    eyebrow: "BEAUTY • SCIENCE • YOU",
    headlineLine1: "Your skin,",
    headlineLine2: "in its own element.",
    subcopy: "Premium skincare for a naturally radiant you.",
    primaryCta: { label: "Shop Skincare", href: "/collections?category=Skincare" },
    secondaryCta: { label: "Explore Combos", href: "/collections?category=Face+Care+Combos" },
    image: "/images/hero/hero-banner.jpg",
    objectPosition: "object-[72%_center] sm:object-center",
  },
  {
    id: "radiance",
    eyebrow: "VITAMIN C • ALPHA ARBUTIN",
    headlineLine1: "Luminous glow,",
    headlineLine2: "clinically crafted.",
    subcopy: "Targeted brightening serums to fade dark spots and restore even radiance.",
    primaryCta: { label: "Shop Brightening", href: "/collections?concern=Pigmentation" },
    secondaryCta: { label: "Glow Combos", href: "/collections?category=Face+Care+Combos" },
    image: "/images/hero/hero-banner-2.jpg?v=2",
    objectPosition: "object-[72%_center] sm:object-center",
  },
  {
    id: "hair-revival",
    eyebrow: "ROSEMARY • REDENSYL • ARGAN",
    headlineLine1: "Stronger roots,",
    headlineLine2: "effortless shine.",
    subcopy: "Sulphate-free scalp and hair rituals designed for visibly fuller density.",
    primaryCta: { label: "Shop Haircare", href: "/collections?category=Hair+Care" },
    secondaryCta: { label: "Hair Combos", href: "/collections?category=Hair+Combos" },
    image: "/images/hero/hero-banner-3.jpg",
    objectPosition: "object-[72%_center] sm:object-center",
  },
];

export function useHeroViewModel(autoPlayMs = 6000) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const next = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  const goTo = useCallback((idx: number) => {
    setActiveIndex(idx);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(next, autoPlayMs);
    return () => clearInterval(timer);
  }, [paused, next, autoPlayMs]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      if (delta < 0) next();
      else prev();
    }
    touchStartX.current = null;
  };

  return {
    slides: HERO_SLIDES,
    activeIndex,
    activeSlide: HERO_SLIDES[activeIndex],
    next,
    prev,
    goTo,
    setPaused,
    onTouchStart,
    onTouchEnd,
  };
}
