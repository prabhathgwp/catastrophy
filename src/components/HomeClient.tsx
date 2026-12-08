"use client";

import React, { useMemo } from "react";
import { Bookmark, Sparkles } from "lucide-react";
import { HeroHotspot } from "@/components/HeroHotspot";
import { ArticleCard } from "@/components/ArticleCard";
import { AffiliateProductCard } from "@/components/AffiliateProductCard";
import { POSTS } from "@/data/posts";
import { PRODUCTS } from "@/data/products";
import { useSavedFinds } from "@/context/SavedFindsContext";

const CATEGORIES = ["All", "Living", "Dining", "Wellness", "Play"] as const;

export function HomeClient() {
  const { activeCategory, setActiveCategory, openDrawer, savedIds } =
    useSavedFinds();

  const magazinePosts = useMemo(() => {
    const nonHeroPosts = POSTS.filter((p) => !p.featured);
    if (activeCategory === "All") return nonHeroPosts;
    const filtered = POSTS.filter((p) => p.category === activeCategory);
    return filtered.length > 0 ? filtered : nonHeroPosts;
  }, [activeCategory]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "All") return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <div>
      {/* Interactive Full-Bleed "Shop the Story" Hero */}
      <HeroHotspot />

      {/* Editorial Manifesto Strip */}
      <section className="border-b border-[#E8E2D9] bg-[#FAF8F5]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <div className="flex items-center gap-3">
            <Sparkles className="h-4 w-4 shrink-0 text-[#C86D51]" />
            <p className="font-serif text-base italic text-[#1C1C1C] sm:text-lg">
              “Objects chosen for architectural calm, honest materials, and
              feline instinct.”
            </p>
          </div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#6E6A63]">
            Issue No. 14 · Autumn / Winter Edit
          </p>
        </div>
      </section>

      {/* Editorial Magazine Section */}
      <section
        id="magazine"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-6 border-b border-[#E8E2D9] pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C86D51]">
              The Journal
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#1C1C1C] sm:text-4xl">
              Recent Stories & Interiors
            </h2>
          </div>

          {/* Editorial Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                    active
                      ? "border-[#1C1C1C] bg-[#1C1C1C] text-[#FAF8F5]"
                      : "border-[#E8E2D9] bg-white text-[#6E6A63] hover:border-[#C86D51] hover:text-[#1C1C1C]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
          {magazinePosts.map((post) => (
            <ArticleCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      {/* Curated Amazon Affiliate Storefront Section */}
      <section
        id="curated-shop"
        className="scroll-mt-24 border-t border-[#E8E2D9] bg-[#F5F1EA]/70 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#E8E2D9] pb-8 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C86D51]">
                Curated Amazon Storefront
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#1C1C1C] sm:text-4xl">
                The Design Edit
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6E6A63]">
                Vetted for material integrity, durability, and quiet aesthetics.
                Bookmark your favorites to compare in your Saved Finds drawer,
                then check out seamlessly on Amazon.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-[#C86D51] bg-[#C86D51] text-white"
                        : "border-[#E8E2D9] bg-white text-[#6E6A63] hover:border-[#1C1C1C] hover:text-[#1C1C1C]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-Column Editorial Product Grid */}
          <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <AffiliateProductCard
                key={product.id}
                product={product}
                variant="grid"
              />
            ))}
          </div>

          {/* Saved Finds Callout Banner */}
          <div className="mt-14 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#E8E2D9] bg-white px-6 py-6 sm:flex-row sm:px-8">
            <div>
              <h3 className="font-serif text-xl font-medium text-[#1C1C1C]">
                Building a calmer room for your cat?
              </h3>
              <p className="mt-1 text-xs text-[#6E6A63]">
                Save pieces across stories to compare materials and open them
                all in Amazon tabs when you are ready.
              </p>
            </div>
            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#1C1C1C] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#C86D51]"
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Open Saved Finds ({savedIds.length})</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
