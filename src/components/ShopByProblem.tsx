"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { MoreHorizontal, X } from "lucide-react";
import { ScrollReveal } from "./ScrollReveal";

interface ProblemItem {
  label: string;
  concern: string;
  image: string;
  ring: string;
}

const ROW_1: ProblemItem[] = [
  { label: "Acne", concern: "Acne", image: "/images/problems/acne.jpg?v=3", ring: "from-[#FADAE4] to-[#FFF0F3]" },
  { label: "Pimples", concern: "Acne", image: "/images/problems/pimples.jpg?v=3", ring: "from-[#FCDDC5] to-[#FFF0F3]" },
  { label: "Wrinkle", concern: "Fine lines", image: "/images/problems/wrinkle.jpg?v=3", ring: "from-[#EFE2F8] to-[#FFF0F3]" },
  { label: "Blackheads", concern: "Blackheads", image: "/images/problems/blackheads.jpg?v=3", ring: "from-[#D8F3C6] to-[#FFF0F3]" },
  { label: "Dark spots", concern: "Dark spots", image: "/images/problems/dark-spots.jpg?v=3", ring: "from-[#FBF0C9] to-[#FFF0F3]" },
  { label: "Brightening", concern: "Dullness", image: "/images/problems/brightening.jpg?v=3", ring: "from-[#FBF0C9] to-[#FFF0F3]" },
  { label: "Excess sebum", concern: "Excess oil", image: "/images/problems/excess-sebum.jpg?v=3", ring: "from-[#FCDDC5] to-[#FFF0F3]" },
];

const ROW_2: ProblemItem[] = [
  { label: "Dry Skin", concern: "Dryness", image: "/images/problems/dry-skin.jpg?v=3", ring: "from-[#E7DDFC] to-[#FFF0F3]" },
  { label: "Sun-damaged skin", concern: "Sun protection", image: "/images/problems/sun-damaged-skin.jpg?v=3", ring: "from-[#FBF0C9] to-[#FFF0F3]" },
  { label: "Uneven texture", concern: "Uneven texture", image: "/images/problems/uneven-texture.jpg?v=3", ring: "from-[#EFE2F8] to-[#FFF0F3]" },
  { label: "Clogged pores", concern: "Clogged pores", image: "/images/problems/clogged-pores.jpg?v=3", ring: "from-[#FADAE4] to-[#FFF0F3]" },
  { label: "Flaky skin", concern: "Dryness", image: "/images/problems/flaky-skin.jpg?v=3", ring: "from-[#D9ECFF] to-[#FFF0F3]" },
  { label: "Sagging", concern: "Fine lines", image: "/images/problems/sagging.jpg?v=3", ring: "from-[#EFE2F8] to-[#FFF0F3]" },
  { label: "Dark Circles", concern: "Pigmentation", image: "/images/problems/dark-circles.jpg?v=3", ring: "from-[#FCDDC5] to-[#FFF0F3]" },
];

const ALL_PROBLEMS: ProblemItem[] = [...ROW_1, ...ROW_2];

function ProblemChip({ item }: { item: ProblemItem }) {
  return (
    <Link
      href={`/collections?concern=${encodeURIComponent(item.concern)}`}
      className="group flex flex-col items-center gap-2.5 w-28 sm:w-32 shrink-0"
    >
      <div
        className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-br ${item.ring} border border-[#EBBAC6] shadow-sm group-hover:scale-105 group-hover:shadow-md transition-all duration-300 overflow-hidden`}
      >
        <img
          src={item.image}
          alt={item.label}
          loading="lazy"
          className="w-full h-full object-cover rounded-full"
        />
      </div>
      <span className="text-xs sm:text-[13px] font-medium text-[#2B161C] text-center leading-tight group-hover:text-[#B85D76] transition-colors">
        {item.label}
      </span>
    </Link>
  );
}

export function ShopByProblem() {
  const [showAllMobile, setShowAllMobile] = useState(false);

  useEffect(() => {
    if (!showAllMobile) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showAllMobile]);

  return (
    <section className="py-10 sm:py-14 overflow-hidden bg-[#FFF7F8] border-y border-[#F5D0D8]/60">
      <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 mb-7 flex items-end justify-between gap-4">
        <div>
          <ScrollReveal delayMs={0}>
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#B85D76] font-semibold block">
              TARGETED SOLUTIONS
            </span>
          </ScrollReveal>
          <ScrollReveal delayMs={120}>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#2B161C] mt-1">
              Shop By Problem
            </h2>
          </ScrollReveal>
        </div>

        {/* Mobile Clean Ellipsis Button (no circle background, subtle shadow) */}
        <button
          type="button"
          onClick={() => setShowAllMobile(true)}
          aria-label="View all skin problems"
          className="md:hidden inline-flex items-center justify-center p-2 text-[#2B161C] hover:text-[#B85D76] drop-shadow-[0_2px_4px_rgba(43,22,28,0.22)] active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <MoreHorizontal className="w-6 h-6" />
        </button>
      </div>

      {/* Row 1: Smooth Slow Auto-Scroll LEFT */}
      <div className="relative flex overflow-hidden py-2 group/row1">
        <div className="flex gap-6 sm:gap-8 lxfx-marquee-left group-hover/row1:[animation-play-state:paused]">
          {[...ROW_1, ...ROW_1, ...ROW_1].map((item, idx) => (
            <ProblemChip key={`r1-${idx}-${item.label}`} item={item} />
          ))}
        </div>
      </div>

      {/* Row 2: Smooth Slow Auto-Scroll RIGHT */}
      <div className="relative flex overflow-hidden py-2 mt-4 group/row2">
        <div className="flex gap-6 sm:gap-8 lxfx-marquee-right group-hover/row2:[animation-play-state:paused]">
          {[...ROW_2, ...ROW_2, ...ROW_2].map((item, idx) => (
            <ProblemChip key={`r2-${idx}-${item.label}`} item={item} />
          ))}
        </div>
      </div>

      {/* Mobile All-Problems Card Modal */}
      {showAllMobile && (
        <div
          className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-[#2B161C]/50 backdrop-blur-sm p-3 sm:p-6"
          onClick={() => setShowAllMobile(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[82dvh] bg-[#FFF7F8] border border-[#F5D0D8] rounded-[12px] shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 bg-[#FFF0F3] border-b border-[#F5D0D8]">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#B85D76] font-semibold">
                  ALL SKIN CONCERNS
                </p>
                <h3 className="font-editorial text-xl text-[#2B161C]">
                  Shop By Problem
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAllMobile(false)}
                aria-label="Close problems card"
                className="w-8 h-8 rounded-[6px] bg-white border border-[#F5D0D8] flex items-center justify-center text-[#2B161C] hover:bg-[#FFE0E6] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-3 gap-4">
              {ALL_PROBLEMS.map((item) => (
                <Link
                  key={`modal-${item.label}`}
                  href={`/collections?concern=${encodeURIComponent(item.concern)}`}
                  onClick={() => setShowAllMobile(false)}
                  className="group flex flex-col items-center gap-2 p-2 rounded-[8px] bg-white/80 border border-[#F5D0D8]/70 hover:border-[#B85D76] transition-colors"
                >
                  <div
                    className={`w-16 h-16 rounded-full p-0.5 bg-gradient-to-br ${item.ring} border border-[#EBBAC6] overflow-hidden`}
                  >
                    <img
                      src={item.image}
                      alt={item.label}
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#2B161C] text-center leading-tight group-hover:text-[#B85D76]">
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
