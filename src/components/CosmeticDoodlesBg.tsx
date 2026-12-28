"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const HIDE_DOODLES_ROUTES = ["/franchise_enqire", "/appointment_enqire", "/course_enqire"];

export function CosmeticDoodlesBg() {
  const pathname = usePathname();
  const layerSlowRef = useRef<HTMLDivElement | null>(null);
  const layerFastRef = useRef<HTMLDivElement | null>(null);
  const hidden = HIDE_DOODLES_ROUTES.some((r) => pathname?.startsWith(r));

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        if (layerSlowRef.current) {
          layerSlowRef.current.style.transform = `translate3d(0, ${-(y * 0.05) % 240}px, 0)`;
        }
        if (layerFastRef.current) {
          layerFastRef.current.style.transform = `translate3d(0, ${-(y * 0.1) % 320}px, 0)`;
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

  if (hidden) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none opacity-[0.95]"
    >
      {/* Slow parallax layer */}
      <div ref={layerSlowRef} className="absolute inset-0 will-change-transform">
        {/* Serum Dropper Doodle (Top Left) */}
        <svg
          className="absolute top-[14%] left-[4%] w-16 h-16 text-[#B85D76] lxfx-doodle-float"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M27 8h10v6a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2V8Z" />
          <path d="M24 16h16v5H24z" />
          <rect x="20" y="21" width="24" height="33" rx="6" />
          <path d="M26 32h12M28 38h8" />
        </svg>

        {/* Botanical Leaf Doodle (Top Right) */}
        <svg
          className="absolute top-[22%] right-[6%] w-20 h-20 text-[#B85D76] lxfx-doodle-float-delayed"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <path d="M14 50C14 28 30 14 52 12c-2 22-16 38-38 38Z" />
          <path d="M14 50L44 20" />
          <path d="M26 38l-2-9M34 30l-9-2M32 32l9 2" />
        </svg>

        {/* Cream Jar Doodle (Bottom Left) */}
        <svg
          className="absolute top-[68%] left-[7%] w-16 h-16 text-[#B85D76] lxfx-doodle-float-delayed"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <rect x="14" y="18" width="36" height="8" rx="3" />
          <path d="M16 26h32v18a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8V26Z" />
          <path d="M24 38h16" />
        </svg>
      </div>

      {/* Faster parallax layer */}
      <div ref={layerFastRef} className="absolute inset-0 will-change-transform">
        {/* Serum Droplet Doodle (Mid Left) */}
        <svg
          className="absolute top-[45%] left-[12%] w-12 h-12 text-[#C96E87] lxfx-doodle-float"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <path d="M24 6C24 6 11 21 11 30a13 13 0 0 0 26 0C37 21 24 6 24 6Z" />
          <path d="M18 31a6 6 0 0 0 6 6" strokeLinecap="round" />
        </svg>

        {/* Sparkle / Botanical Blossom (Mid Right) */}
        <svg
          className="absolute top-[56%] right-[10%] w-14 h-14 text-[#C96E87] lxfx-doodle-float"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <path d="M32 10c4 10 12 18 22 22-10 4-18 12-22 22-4-10-12-18-22-22 10-4 18-12 22-22Z" />
        </svg>

        {/* Lipstick / Tube Doodle (Bottom Right) */}
        <svg
          className="absolute top-[82%] right-[14%] w-14 h-14 text-[#B85D76] lxfx-doodle-float-delayed"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <path d="M24 28h16v24H24z" />
          <path d="M27 28V16l10-5v17" />
          <path d="M21 52h22" />
        </svg>
      </div>
    </div>
  );
}
