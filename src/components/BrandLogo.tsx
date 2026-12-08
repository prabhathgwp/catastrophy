import React from "react";

interface BrandLogoProps {
  size?: "md" | "lg";
}

export function BrandLogo({ size = "md" }: BrandLogoProps) {
  const iconSize = size === "lg" ? "h-12 w-12" : "h-9 w-9 sm:h-11 sm:w-11";
  const textSize =
    size === "lg"
      ? "text-xl sm:text-2xl tracking-[0.22em]"
      : "text-base sm:text-xl lg:text-[22px] tracking-[0.22em]";

  return (
    <span className="inline-flex items-center gap-1 select-none">
      <img
        src="/images/logo-mark.png"
        alt=""
        aria-hidden="true"
        className={`${iconSize} shrink-0 object-contain mix-blend-multiply`}
      />
      <span
        className={`font-serif font-bold uppercase text-[#1C1C1C] ${textSize}`}
      >
        CATASTROPHY
      </span>
    </span>
  );
}
