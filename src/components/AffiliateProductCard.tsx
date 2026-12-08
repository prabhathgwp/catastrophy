"use client";

import React from "react";
import { Bookmark, ExternalLink } from "lucide-react";
import { AffiliateProduct, PRICE_DISCLAIMER } from "@/data/products";
import { useSavedFinds } from "@/context/SavedFindsContext";

interface AffiliateProductCardProps {
  product: AffiliateProduct;
  variant?: "grid" | "inline" | "sidebar";
}

export function AffiliateProductCard({
  product,
  variant = "grid",
}: AffiliateProductCardProps) {
  const { isSaved, toggleSaved, triggerAmazonToast } = useSavedFinds();
  const saved = isSaved(product.id);

  const handleAmazonClick = () => {
    triggerAmazonToast(product.name);
  };

  if (variant === "inline") {
    return (
      <aside className="my-10 overflow-hidden rounded-2xl border border-[#E8E2D9] bg-white p-5 shadow-xs transition-shadow hover:shadow-md sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-[#E8E2D9] pb-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C86D51]">
            Shop This Article · Editor Curated
          </span>
          {product.badge && (
            <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6E6A63] border border-[#E8E2D9]">
              {product.badge}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="group relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-xl bg-[#FAF8F5] sm:w-36">
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          <div className="flex flex-1 flex-col">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#6E6A63]">
              {product.brand}
            </p>
            <h4 className="mt-1 font-serif text-xl font-medium text-[#1C1C1C]">
              {product.name}
            </h4>
            <div className="mt-1.5 flex items-center gap-2 text-xs text-[#6E6A63]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C86D51]" />
              <span>{product.bestFor.slice(0, 3).join(" · ")}</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#6E6A63]">
              {product.editorNote}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="max-w-xs">
                <p className="text-lg font-semibold text-[#1C1C1C]">
                  ${product.price.toFixed(2)}
                </p>
                <p className="mt-0.5 text-[10px] leading-snug text-[#6E6A63]">
                  {PRICE_DISCLAIMER}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleSaved(product)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                    saved
                      ? "border-[#C86D51] bg-[#C86D51]/10 text-[#C86D51]"
                      : "border-[#E8E2D9] bg-[#FAF8F5] text-[#1C1C1C] hover:border-[#1C1C1C]"
                  }`}
                >
                  <Bookmark
                    className={`h-3.5 w-3.5 ${saved ? "fill-[#C86D51]" : ""}`}
                  />
                  <span>{saved ? "Saved" : "Save"}</span>
                </button>

                <a
                  href={product.amazonUrl}
                  target="_blank"
                  rel="nofollow sponsored noopener"
                  onClick={handleAmazonClick}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FF9900] px-4 py-2 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#E68A00]"
                >
                  <span>View on Amazon</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  if (variant === "sidebar") {
    return (
      <div className="group flex gap-3.5 rounded-xl border border-[#E8E2D9] bg-white p-3 transition-shadow hover:shadow-sm">
        <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#FAF8F5]">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <p className="truncate text-[10px] uppercase tracking-[0.14em] text-[#6E6A63]">
              {product.brand}
            </p>
            <h4 className="line-clamp-2 font-serif text-sm font-medium leading-snug text-[#1C1C1C]">
              {product.name}
            </h4>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="text-xs font-semibold text-[#1C1C1C]">
                ${product.price.toFixed(2)}
              </span>
              <span className="text-[10px] text-[#6E6A63]">·</span>
              <span className="truncate text-[11px] text-[#6E6A63]">
                {product.bestFor[0] || product.category}
              </span>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-1.5">
            <a
              href={product.amazonUrl}
              target="_blank"
              rel="nofollow sponsored noopener"
              onClick={handleAmazonClick}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#FF9900] px-2.5 py-1.5 text-[11px] font-semibold text-[#111111] transition-colors hover:bg-[#E68A00]"
            >
              <span>Amazon ↗</span>
            </a>
            <button
              type="button"
              onClick={() => toggleSaved(product)}
              aria-label={saved ? "Remove from Saved Finds" : "Save to Finds"}
              className={`inline-flex cursor-pointer items-center justify-center rounded-full border p-1.5 transition-colors ${
                saved
                  ? "border-[#C86D51] bg-[#C86D51]/10 text-[#C86D51]"
                  : "border-[#E8E2D9] bg-[#FAF8F5] text-[#6E6A63] hover:text-[#1C1C1C]"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${saved ? "fill-[#C86D51]" : ""}`}
              />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Default "grid" variant — 3:4 editorial product card
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8E2D9] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      {/* 3:4 Vertical Product Image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#FAF8F5]">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Subtle Badge */}
        {product.badge && (
          <span
            className={`absolute left-3.5 top-3.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md ${
              product.badge === "Top Pick" || product.badge === "Best Premium"
                ? "bg-[#1C1C1C]/85 text-[#FAF8F5]"
                : "bg-white/90 text-[#1C1C1C] border border-[#E8E2D9]"
            }`}
          >
            {product.badge}
          </span>
        )}

        {/* Quick Save Floating Icon */}
        <button
          type="button"
          onClick={() => toggleSaved(product)}
          aria-label={saved ? `Remove ${product.name} from Saved Finds` : `Save ${product.name}`}
          className={`absolute right-3.5 top-3.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full backdrop-blur-md transition-all ${
            saved
              ? "bg-[#C86D51] text-white shadow-md"
              : "bg-white/85 text-[#1C1C1C] hover:bg-white"
          }`}
        >
          <Bookmark className={`h-4 w-4 ${saved ? "fill-white" : ""}`} />
        </button>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6E6A63]">
            {product.brand}
          </span>
          <span className="text-[10px] uppercase tracking-[0.14em] text-[#C86D51]">
            {product.category}
          </span>
        </div>

        <h3 className="mt-1.5 font-serif text-lg font-medium leading-snug text-[#1C1C1C]">
          {product.name}
        </h3>

        {/* Best-For Highlights */}
        <div className="mt-2 flex items-center gap-2 text-xs text-[#6E6A63]">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C86D51]" />
          <span className="truncate">
            {product.bestFor.slice(0, 2).join(" · ")}
          </span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#6E6A63]">
          {product.shortDescription}
        </p>

        {/* Price & Seasonal Disclaimer */}
        <div className="mt-auto pt-4">
          <div className="border-t border-[#E8E2D9]/80 pt-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-lg font-semibold tracking-tight text-[#1C1C1C]">
                ${product.price.toFixed(2)}
              </span>
              <span className="text-[10px] uppercase tracking-[0.12em] text-[#6E6A63]">
                Amazon US
              </span>
            </div>
            <p className="mt-1 text-[10px] leading-snug text-[#6E6A63]">
              {PRICE_DISCLAIMER}
            </p>
          </div>

          {/* Dual Action Buttons */}
          <div className="mt-3.5 flex items-center gap-2">
            <a
              href={product.amazonUrl}
              target="_blank"
              rel="nofollow sponsored noopener"
              onClick={handleAmazonClick}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#FF9900] px-4 py-2.5 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#E68A00]"
            >
              <span>View on Amazon ↗</span>
            </a>

            <button
              type="button"
              onClick={() => toggleSaved(product)}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                saved
                  ? "border-[#C86D51] bg-[#C86D51]/10 text-[#C86D51]"
                  : "border-[#E8E2D9] bg-[#FAF8F5] text-[#1C1C1C] hover:border-[#1C1C1C]"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${saved ? "fill-[#C86D51]" : ""}`}
              />
              <span>{saved ? "Saved" : "Save"}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
