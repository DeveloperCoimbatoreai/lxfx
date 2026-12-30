import React from "react";

export function BrandLogo({
  variant = "dark",
  size = "md",
}: {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
}) {
  const isLight = variant === "light";
  const mainColor = isLight ? "text-[#FFF7F8]" : "text-[#4A2511]";
  const subColor = isLight ? "text-[#E6D4D9]" : "text-[#5C341D]";
  const tmBorder = isLight ? "border-[#E6D4D9] text-[#E6D4D9]" : "border-[#4A2511] text-[#4A2511]";

  const titleSize =
    size === "sm"
      ? "text-xl tracking-[0.14em]"
      : size === "lg"
        ? "text-3xl sm:text-4xl tracking-[0.16em]"
        : "text-2xl sm:text-[26px] tracking-[0.14em]";

  const subSize =
    size === "sm"
      ? "text-[8px] tracking-[0.34em]"
      : size === "lg"
        ? "text-[10px] tracking-[0.38em]"
        : "text-[9px] tracking-[0.36em]";

  return (
    <span className="inline-flex flex-col items-center leading-none select-none">
      <span className="inline-flex items-start gap-0.5">
        <span className={`font-editorial font-bold ${titleSize} ${mainColor}`}>
          LX&nbsp;FX
        </span>
        <span
          className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border text-[6px] font-bold leading-none mt-0.5 ${tmBorder}`}
        >
          TM
        </span>
      </span>
      <span className={`font-sans font-bold uppercase mt-0.5 ${subSize} ${subColor}`}>
        COSMETICS
      </span>
    </span>
  );
}
