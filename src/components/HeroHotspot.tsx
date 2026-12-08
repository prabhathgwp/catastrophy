"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, ExternalLink, Sparkles } from "lucide-react";
import { getProductById, AffiliateProduct } from "@/data/products";
import { POSTS } from "@/data/posts";
import { useSavedFinds } from "@/context/SavedFindsContext";

interface HotspotItem {
  id: string;
  productId: string;
  xPercent: number;
  yPercent: number;
  popoverSide: "left" | "right";
}

const HERO_HOTSPOTS: HotspotItem[] = [
  {
    id: "hs-lounger",
    productId: "petfusion-ultimate-cat-scratcher-lounge",
    xPercent: 42,
    yPercent: 66,
    popoverSide: "right",
  },
  {
    id: "hs-bowls",
    productId: "necoichi-extra-wide-raised-ceramic-bowl",
    xPercent: 70,
    yPercent: 81,
    popoverSide: "left",
  },
  {
    id: "hs-tower",
    productId: "smartcat-ultimate-scratching-post",
    xPercent: 73,
    yPercent: 38,
    popoverSide: "left",
  },
];

export function HeroHotspot() {
  const [activeId, setActiveId] = useState<string | null>("hs-tower");
  const { isSaved, toggleSaved, triggerAmazonToast } = useSavedFinds();
  const coverStory = POSTS.find((p) => p.featured) ?? POSTS[0];

  const resolvedHotspots = HERO_HOTSPOTS.map((hs) => ({
    ...hs,
    product: getProductById(hs.productId),
  })).filter(
    (item): item is HotspotItem & { product: AffiliateProduct } =>
      Boolean(item.product)
  );

  return (
    <section aria-label="Featured Story: Shop the Room" className="w-full">
      {/* Full-bleed Editorial Hero Container */}
      <div className="relative h-[62vh] min-h-[460px] w-full overflow-hidden bg-[#1C1C1C] md:h-[78vh] md:min-h-[600px]">
        {/* Editorial Background Image */}
        <img
          src="/images/hero-lounger.jpg"
          alt="Sunlit mid-century living room with a cat resting on a sculptural walnut wooden lounger"
          className="h-full w-full object-cover object-center"
        />

        {/* Refined Editorial Scrim for Readability */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1C1C]/80 via-[#1C1C1C]/20 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1C1C1C]/55 via-transparent to-transparent" />

        {/* Interactive Hotspot Hint Pill (Desktop) */}
        <div className="absolute right-6 top-6 hidden items-center gap-2 rounded-full border border-white/30 bg-[#1C1C1C]/45 px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-[#FAF8F5] backdrop-blur-md md:flex">
          <Sparkles className="h-3.5 w-3.5 text-[#FF9900]" />
          <span>Hover or tap pins to Shop the Story</span>
        </div>

        {/* Desktop Interactive Hotspot Pins */}
        <div className="hidden md:block">
          {resolvedHotspots.map(({ id, xPercent, yPercent, popoverSide, product }) => {
            const isOpen = activeId === id;
            const saved = isSaved(product.id);

            return (
              <div
                key={id}
                style={{ left: `${xPercent}%`, top: `${yPercent}%` }}
                className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                onMouseEnter={() => setActiveId(id)}
                onMouseLeave={() => setActiveId(null)}
              >
                {/* Pulsing Minimalist Hotspot Button */}
                <button
                  type="button"
                  onClick={() => setActiveId(isOpen ? null : id)}
                  aria-label={`Inspect ${product.name}`}
                  aria-expanded={isOpen}
                  className="group relative flex h-8 w-8 cursor-pointer items-center justify-center focus:outline-none"
                >
                  <span className="animate-hotspot-pulse absolute inline-flex h-7 w-7 rounded-full bg-white/75" />
                  <span
                    className={`relative inline-flex h-4 w-4 rounded-full border-2 border-white shadow-lg transition-transform duration-300 ${
                      isOpen
                        ? "scale-125 bg-[#C86D51]"
                        : "bg-[#1C1C1C]/85 group-hover:scale-110"
                    }`}
                  />
                </button>

                {/* Glassmorphic Floating Popover Card */}
                {isOpen && (
                  <div
                    className={`absolute top-1/2 z-30 w-72 -translate-y-1/2 rounded-2xl border border-white/60 bg-white/92 p-3.5 text-[#1C1C1C] shadow-2xl backdrop-blur-xl transition-all duration-200 ${
                      popoverSide === "right" ? "left-10" : "right-10"
                    }`}
                  >
                    <div className="flex gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-20 w-16 shrink-0 rounded-xl object-cover bg-[#FAF8F5]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C86D51]">
                          {product.brand}
                        </p>
                        <h3 className="mt-0.5 line-clamp-2 font-serif text-sm font-semibold leading-snug text-[#1C1C1C]">
                          {product.name}
                        </h3>
                        <div className="mt-1 flex items-center gap-1.5 text-xs">
                          <span className="font-semibold text-[#1C1C1C]">
                            ${product.price.toFixed(2)}
                          </span>
                          <span className="text-[#6E6A63]">·</span>
                          <span className="text-[11px] text-[#6E6A63]">
                            Amazon US
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] leading-tight text-[#6E6A63]">
                          Prices may vary with seasonal offers.
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <a
                        href={product.amazonUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener"
                        onClick={() => triggerAmazonToast(product.name)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#FF9900] px-3 py-2 text-[11px] font-semibold text-[#111111] transition-colors hover:bg-[#E68A00]"
                      >
                        <span>View on Amazon ↗</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => toggleSaved(product)}
                        aria-label={saved ? "Saved" : "Save item"}
                        className={`inline-flex cursor-pointer items-center justify-center rounded-full border p-2 transition-colors ${
                          saved
                            ? "border-[#C86D51] bg-[#C86D51]/10 text-[#C86D51]"
                            : "border-[#E8E2D9] bg-white text-[#1C1C1C] hover:border-[#1C1C1C]"
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${
                            saved ? "fill-[#C86D51]" : ""
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom-Left Editorial Headline & CTA */}
        <div className="absolute inset-x-0 bottom-0 z-10 mx-auto max-w-7xl px-4 pb-8 sm:px-6 sm:pb-12 lg:px-8">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FAF8F5]/85">
              {coverStory.issueNumber}
            </p>
            <h1 className="mt-3 font-serif text-3xl font-medium leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-5xl">
              {coverStory.title}
            </h1>
            <p className="mt-3 hidden text-sm leading-relaxed text-[#FAF8F5]/85 sm:block">
              {coverStory.subtitle}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={`/articles/${coverStory.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#FAF8F5] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1C1C1C] transition-colors hover:bg-[#C86D51] hover:text-white"
              >
                <span>Read Full Story</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href="#curated-shop"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white backdrop-blur-md transition-colors hover:bg-white/20"
              >
                <span>Shop the Edit</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Graceful Fallback: Horizontal Swipeable "Shop the Hero Story" Strip */}
      <div className="border-b border-[#E8E2D9] bg-[#F4F0E9] px-4 py-5 md:hidden">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C86D51]">
            Shop the Hero Room
          </p>
          <span className="text-[11px] text-[#6E6A63]">Swipe →</span>
        </div>

        <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-1">
          {resolvedHotspots.map(({ product }) => {
            const saved = isSaved(product.id);
            return (
              <div
                key={product.id}
                className="flex w-72 shrink-0 items-center gap-3 rounded-xl border border-[#E8E2D9] bg-white p-3 shadow-xs"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-20 w-16 shrink-0 rounded-lg object-cover bg-[#FAF8F5]"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10px] uppercase tracking-[0.12em] text-[#6E6A63]">
                    {product.brand}
                  </p>
                  <h3 className="truncate font-serif text-sm font-medium text-[#1C1C1C]">
                    {product.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-[#1C1C1C]">
                    ${product.price.toFixed(2)} · Amazon US
                  </p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <a
                      href={product.amazonUrl}
                      target="_blank"
                      rel="nofollow sponsored noopener"
                      onClick={() => triggerAmazonToast(product.name)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#FF9900] px-2.5 py-1.5 text-[11px] font-semibold text-[#111111]"
                    >
                      <span>Amazon</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => toggleSaved(product)}
                      className={`rounded-full border p-1.5 ${
                        saved
                          ? "border-[#C86D51] bg-[#C86D51]/10 text-[#C86D51]"
                          : "border-[#E8E2D9] bg-[#FAF8F5] text-[#1C1C1C]"
                      }`}
                      aria-label={saved ? "Remove from Saved" : "Save item"}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${saved ? "fill-[#C86D51]" : ""}`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
