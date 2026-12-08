"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { Search, X, ArrowUpRight, ExternalLink, Bookmark } from "lucide-react";
import { useSavedFinds } from "@/context/SavedFindsContext";
import { POSTS } from "@/data/posts";
import { PRODUCTS } from "@/data/products";

export function SearchModal() {
  const {
    isSearchOpen,
    closeSearch,
    isSaved,
    toggleSaved,
    triggerAmazonToast,
  } = useSavedFinds();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery("");
    }
  }, [isSearchOpen]);

  const normalized = query.trim().toLowerCase();

  const matchingPosts = useMemo(() => {
    if (!normalized) return POSTS.slice(0, 3);
    return POSTS.filter(
      (p) =>
        p.title.toLowerCase().includes(normalized) ||
        p.excerpt.toLowerCase().includes(normalized) ||
        p.category.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  const matchingProducts = useMemo(() => {
    if (!normalized) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(normalized) ||
        p.brand.toLowerCase().includes(normalized) ||
        p.category.toLowerCase().includes(normalized) ||
        p.shortDescription.toLowerCase().includes(normalized) ||
        p.bestFor.some((b) => b.toLowerCase().includes(normalized)) ||
        p.asin.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search CATASTROPHY"
    >
      <div
        onClick={closeSearch}
        className="fixed inset-0 bg-[#1C1C1C]/50 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E8E2D9] bg-[#FAF8F5] shadow-2xl">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-[#E8E2D9] bg-white px-5 py-4">
          <Search className="h-5 w-5 text-[#C86D51]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search scratching posts, water fountains, cat beds, care guides..."
            className="w-full bg-transparent text-sm text-[#1C1C1C] placeholder:text-[#6E6A63]/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6E6A63] hover:bg-[#FAF8F5] hover:text-[#1C1C1C]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search Results */}
        <div className="max-h-[65vh] overflow-y-auto p-5 sm:p-6">
          {/* Editorial Stories */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E6A63]">
              {normalized ? "Matching Stories" : "Featured Stories"}
            </p>
            {matchingPosts.length === 0 ? (
              <p className="mt-2 text-xs text-[#6E6A63]">
                No stories found for “{query}”.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {matchingPosts.map((post) => (
                  <Link
                    key={post.slug}
                    href={`/articles/${post.slug}`}
                    onClick={closeSearch}
                    className="group flex items-center gap-3.5 rounded-xl border border-transparent bg-white p-2.5 transition-colors hover:border-[#E8E2D9]"
                  >
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="h-12 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[#C86D51]">
                        {post.category} · {post.readTime}
                      </p>
                      <h4 className="truncate font-serif text-sm font-medium text-[#1C1C1C] group-hover:text-[#C86D51]">
                        {post.title}
                      </h4>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6E6A63] group-hover:text-[#C86D51]" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Curated Affiliate Products */}
          <div className="mt-7">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E6A63]">
              {normalized ? "Matching Curated Objects" : "Popular Curated Finds"}
            </p>
            {matchingProducts.length === 0 ? (
              <p className="mt-2 text-xs text-[#6E6A63]">
                No curated products found for “{query}”.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {matchingProducts.map((product) => {
                  const saved = isSaved(product.id);
                  return (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 rounded-xl border border-[#E8E2D9] bg-white p-2.5"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-16 w-14 shrink-0 rounded-lg object-cover bg-[#FAF8F5]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10px] uppercase tracking-[0.12em] text-[#6E6A63]">
                          {product.brand}
                        </p>
                        <h4 className="truncate font-serif text-sm font-medium text-[#1C1C1C]">
                          {product.name}
                        </h4>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-[#1C1C1C]">
                            ${product.price.toFixed(2)}
                          </span>
                          <a
                            href={product.amazonUrl}
                            target="_blank"
                            rel="nofollow sponsored noopener"
                            onClick={() => triggerAmazonToast(product.name)}
                            className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#FF9900] px-2.5 py-1 text-[10px] font-semibold text-[#111111] hover:bg-[#E68A00]"
                          >
                            Amazon
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => toggleSaved(product)}
                            aria-label="Toggle save"
                            className={`cursor-pointer rounded-full border p-1 ${
                              saved
                                ? "border-[#C86D51] text-[#C86D51]"
                                : "border-[#E8E2D9] text-[#6E6A63]"
                            }`}
                          >
                            <Bookmark
                              className={`h-3 w-3 ${
                                saved ? "fill-[#C86D51]" : ""
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
