"use client";

import React, { useState } from "react";
import { Heart } from "lucide-react";

const PARTICLES = [
  { tx: "-20px", ty: "-18px", delay: "0ms" },
  { tx: "0px", ty: "-24px", delay: "20ms" },
  { tx: "20px", ty: "-18px", delay: "10ms" },
  { tx: "25px", ty: "0px", delay: "30ms" },
  { tx: "18px", ty: "19px", delay: "15ms" },
  { tx: "0px", ty: "24px", delay: "25ms" },
  { tx: "-18px", ty: "19px", delay: "20ms" },
  { tx: "-25px", ty: "0px", delay: "10ms" },
];

export function WishlistHeartButton({
  wishlisted,
  onToggle,
  productName,
  className = "",
  iconClassName = "w-5 h-5",
}: {
  wishlisted: boolean;
  onToggle: () => void;
  productName?: string;
  className?: string;
  iconClassName?: string;
}) {
  const [burstKey, setBurstKey] = useState(0);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!wishlisted) {
      setBurstKey((k) => k + 1);
    }
    onToggle();
  }

  const label = productName
    ? wishlisted
      ? `Remove ${productName} from wishlist`
      : `Save ${productName} to wishlist`
    : wishlisted
      ? "Remove from wishlist"
      : "Save to wishlist";

  const positioning =
    className.includes("absolute") || className.includes("fixed")
      ? className
      : `relative ${className}`;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={wishlisted}
      aria-label={label}
      className={`${positioning} inline-flex items-center justify-center p-1.5 bg-transparent border-0 active:scale-90 transition-transform duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F472B6] rounded-full cursor-pointer`}
    >
      {/* 8 Radial Pink Particles on Like (no circle stroke) */}
      {burstKey > 0 && wishlisted && (
        <span
          key={burstKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          {PARTICLES.map((p, idx) => (
            <span
              key={idx}
              style={
                {
                  "--tx": p.tx,
                  "--ty": p.ty,
                  animationDelay: p.delay,
                } as React.CSSProperties
              }
              className="lxfx-spark-particle absolute w-1.5 h-1.5 rounded-full bg-[#EC4899]"
            />
          ))}
        </span>
      )}

      <Heart
        className={`${iconClassName} transition-all duration-200 drop-shadow-[0_1px_3px_rgba(0,0,0,0.22)] ${
          wishlisted
            ? "fill-[#EC4899] text-[#EC4899] scale-[1.22] lxfx-heart-spring"
            : "text-[#2B161C]/80 hover:text-[#EC4899] hover:scale-110"
        }`}
      />
    </button>
  );
}
