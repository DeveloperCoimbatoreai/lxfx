"use client";

import React, { useEffect, useRef } from "react";

export function CollectionsDoodlesBg() {
  const layerARef = useRef<HTMLDivElement | null>(null);
  const layerBRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        if (layerARef.current) {
          layerARef.current.style.transform = `translate3d(0, ${-(y * 0.06) % 280}px, 0)`;
        }
        if (layerBRef.current) {
          layerBRef.current.style.transform = `translate3d(0, ${-(y * 0.12) % 360}px, 0)`;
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
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none opacity-[0.95]"
    >
      {/* Layer A: Slow-Drifting Editorial Cosmetic Doodles */}
      <div ref={layerARef} className="absolute inset-0 will-change-transform">
        {/* 1. SPF Sunburst Emblem (Top Center-Left) */}
        <svg
          className="absolute top-[10%] left-[26%] w-16 h-16 text-[#C96E87] lxfx-doodle-float"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <circle cx="32" cy="32" r="10" />
          <path d="M32 10v6M32 48v6M10 32h6M48 32h6M16.5 16.5l4.2 4.2M43.3 43.3l4.2 4.2M47.5 16.5l-4.2 4.2M20.7 43.3l-4.2 4.2" />
        </svg>

        {/* 2. Pump Dispenser Bottle (Top Right) */}
        <svg
          className="absolute top-[14%] right-[4%] w-18 h-18 text-[#B85D76] lxfx-doodle-float-delayed"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M26 10h14l4 4" />
          <path d="M32 10v9" />
          <rect x="26" y="19" width="12" height="5" rx="1.5" />
          <rect x="20" y="24" width="24" height="30" rx="6" />
          <path d="M26 35h12M28 41h8" />
        </svg>

        {/* 3. Gua Sha / Jade Stone (Mid Left) */}
        <svg
          className="absolute top-[36%] left-[2%] w-16 h-16 text-[#B85D76] lxfx-doodle-float"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <path d="M18 46c-6-10-4-24 6-30 6-4 14-1 17 5 3-4 10-4 13 2 4 8-2 22-14 27-8 3-17 2-22-4Z" />
          <path d="M24 38c4 3 10 3 15 0" />
        </svg>

        {/* 4. Compact Mirror (Mid Center-Right) */}
        <svg
          className="absolute top-[40%] right-[24%] w-16 h-16 text-[#C96E87] lxfx-doodle-float-delayed"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <circle cx="32" cy="24" r="14" />
          <ellipse cx="32" cy="46" rx="14" ry="7" />
          <path d="M25 20l6-6M28 25l8-8" />
        </svg>

        {/* 5. Lotus / Botanical Blossom (Lower Left) */}
        <svg
          className="absolute top-[74%] left-[18%] w-20 h-20 text-[#B85D76] lxfx-doodle-float"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        >
          <path d="M32 14c6 8 6 20 0 28-6-8-6-20 0-28Z" />
          <path d="M32 42c-10-2-18-10-18-20 10 2 16 10 18 20Z" />
          <path d="M32 42c10-2 18-10 18-20-10 2-16 10-18 20Z" />
          <path d="M18 46h28" />
        </svg>

        {/* 6. Rosemary Botanical Sprig (Bottom Right) */}
        <svg
          className="absolute top-[78%] right-[6%] w-20 h-20 text-[#A84E68] lxfx-doodle-float-delayed"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <path d="M18 52C26 38 36 24 48 12" />
          <path d="M25 41l-8-4M31 33l-8-4M37 25l-7-4M29 38l8 2M35 30l8 2M41 22l7 1" />
        </svg>
      </div>

      {/* Layer B: Faster Parallax Floating Accents */}
      <div ref={layerBRef} className="absolute inset-0 will-change-transform">
        {/* 7. Serum Pipette Dropper (Top Center-Right) */}
        <svg
          className="absolute top-[18%] right-[32%] w-14 h-14 text-[#C96E87] lxfx-doodle-float-delayed"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <path d="M42 12l10 10-6 6-10-10 6-6Z" />
          <path d="M34 20l10 10-18 18-8 2 2-8 14-22Z" />
          <path d="M14 54c0 2.5 2 4 4 4s4-1.5 4-4c0-2-4-6-4-6s-4 4-4 6Z" />
        </svg>

        {/* 8. Squeeze Sunscreen Tube (Mid Right) */}
        <svg
          className="absolute top-[52%] right-[3%] w-16 h-16 text-[#B85D76] lxfx-doodle-float"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 12h28l-4 34H22L18 12Z" />
          <rect x="26" y="46" width="12" height="7" rx="2" />
          <circle cx="32" cy="28" r="5" />
        </svg>

        {/* 9. Wide-Tooth Hair Comb (Lower Center-Right) */}
        <svg
          className="absolute top-[64%] right-[38%] w-16 h-16 text-[#C96E87] lxfx-doodle-float"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <rect x="12" y="20" width="40" height="8" rx="4" />
          <path d="M16 28v14M22 28v14M28 28v14M34 28v14M40 28v14M46 28v14" />
        </svg>

        {/* 10. Twin Hydration Droplets (Mid Center-Left) */}
        <svg
          className="absolute top-[55%] left-[30%] w-12 h-12 text-[#D47A92] lxfx-doodle-float-delayed"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <path d="M18 10s-8 10-8 16a8 8 0 0 0 16 0c0-6-8-16-8-16Z" />
          <path d="M34 20s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11Z" />
        </svg>

        {/* 11. Four-Point Glow Sparkles (Scattered) */}
        <svg
          className="absolute top-[28%] left-[48%] w-10 h-10 text-[#D47A92] lxfx-doodle-float"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <path d="M24 6c2.5 8 7.5 13 15.5 15.5C31.5 24 26.5 29 24 37c-2.5-8-7.5-13-15.5-15.5C16.5 19 21.5 14 24 6Z" />
        </svg>
        <svg
          className="absolute top-[86%] left-[44%] w-12 h-12 text-[#C96E87] lxfx-doodle-float-delayed"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <path d="M24 8c2 7 6.5 11.5 13.5 13.5C30.5 23.5 26 28 24 35c-2-7-6.5-11.5-13.5-13.5C17.5 19.5 22 15 24 8Z" />
        </svg>
      </div>
    </div>
  );
}
