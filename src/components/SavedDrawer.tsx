"use client";

import React from "react";
import { Bookmark, ExternalLink, Trash2, X, Layers } from "lucide-react";
import { useSavedFinds } from "@/context/SavedFindsContext";
import { PRICE_DISCLAIMER } from "@/data/products";

export function SavedDrawer() {
  const {
    isDrawerOpen,
    closeDrawer,
    savedProducts,
    removeSaved,
    clearSaved,
    triggerAmazonToast,
    showToast,
  } = useSavedFinds();

  if (!isDrawerOpen) return null;

  const estimatedTotal = savedProducts.reduce((sum, p) => sum + p.price, 0);

  const handleOpenAllInAmazon = () => {
    if (savedProducts.length === 0) return;
    savedProducts.forEach((product) => {
      window.open(product.amazonUrl, "_blank", "noopener,noreferrer");
    });
    showToast(
      `Opening ${savedProducts.length} Amazon tab${savedProducts.length > 1 ? "s" : ""}...`,
      "amazon"
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Finds Drawer"
    >
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        className="fixed inset-0 bg-[#1C1C1C]/45 backdrop-blur-xs transition-opacity"
      />

      {/* Slide-Over Panel */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E8E2D9] bg-[#FAF8F5] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E8E2D9] bg-white px-6 py-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C86D51]">
              Personal Edit
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-medium text-[#1C1C1C]">
              Saved Finds ({savedProducts.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close Saved Finds drawer"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E8E2D9] text-[#6E6A63] transition-colors hover:border-[#1C1C1C] hover:text-[#1C1C1C]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {savedProducts.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E8E2D9] bg-white text-[#C86D51]">
                <Bookmark className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-medium text-[#1C1C1C]">
                Your edit is currently empty
              </h3>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#6E6A63]">
                Bookmark pieces as you read our stories to compare materials,
                dimensions, and pricing before checking out on Amazon.
              </p>
              <button
                type="button"
                onClick={closeDrawer}
                className="mt-6 cursor-pointer rounded-full bg-[#1C1C1C] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#C86D51]"
              >
                Explore Curated Shop
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {savedProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-4 rounded-2xl border border-[#E8E2D9] bg-white p-3.5"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-24 w-20 shrink-0 rounded-xl object-cover bg-[#FAF8F5]"
                  />

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6E6A63]">
                          {product.brand}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeSaved(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[#6E6A63] transition-colors hover:text-[#C86D51]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>

                      <h3 className="mt-0.5 line-clamp-2 font-serif text-sm font-medium text-[#1C1C1C]">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-[#1C1C1C]">
                        ${product.price.toFixed(2)}
                      </p>
                    </div>

                    <div className="mt-2.5">
                      <a
                        href={product.amazonUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener"
                        onClick={() => triggerAmazonToast(product.name)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#FF9900] px-3 py-2 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#E68A00]"
                      >
                        <span>Buy on Amazon ↗</span>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {savedProducts.length > 0 && (
          <div className="border-t border-[#E8E2D9] bg-white px-6 py-5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-[0.14em] text-[#6E6A63]">
                Estimated Edit Total
              </span>
              <span className="font-serif text-xl font-semibold text-[#1C1C1C]">
                ${estimatedTotal.toFixed(2)}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#6E6A63]">
              {PRICE_DISCLAIMER}
            </p>

            <button
              type="button"
              onClick={handleOpenAllInAmazon}
              className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FF9900] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] transition-colors hover:bg-[#E68A00]"
            >
              <Layers className="h-4 w-4" />
              <span>Open All in Amazon Tabs</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={clearSaved}
              className="mt-2.5 w-full cursor-pointer py-1.5 text-center text-[11px] font-medium text-[#6E6A63] underline-offset-4 hover:text-[#1C1C1C] hover:underline"
            >
              Clear all saved items
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
