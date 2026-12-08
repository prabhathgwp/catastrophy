"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  Search,
  SlidersHorizontal,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { useSavedFinds } from "@/context/SavedFindsContext";
import { BrandLogo } from "@/components/BrandLogo";

const CATEGORIES = ["All", "Living", "Dining", "Wellness", "Play"] as const;

export function Navbar() {
  const {
    savedIds,
    openDrawer,
    openSearch,
    activeCategory,
    setActiveCategory,
  } = useSavedFinds();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCategoryNavigate = (category: string, sectionId = "curated-shop") => {
    setActiveCategory(category);
    setFilterDropdownOpen(false);
    setMobileMenuOpen(false);
    if (pathname !== "/") {
      router.push(`/#${sectionId}`);
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Amazon Affiliate Disclosure Bar */}
      <div className="border-b border-[#E8E2D9] bg-[#F3EFE8] px-4 py-2 text-center text-[11px] tracking-[0.04em] text-[#6E6A63]">
        <p className="mx-auto max-w-7xl">
          Reader-supported editorial. As an Amazon Associate, we earn from
          qualifying purchases.
        </p>
      </div>

      {/* Main Sticky Navigation Bar */}
      <nav
        aria-label="Primary"
        className="border-b border-[#E8E2D9] bg-[#FAF8F5]/95 backdrop-blur-md"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left Navigation Links (Desktop) */}
          <div className="hidden items-center gap-7 md:flex">
            <Link
              href="/#magazine"
              className="text-xs font-medium uppercase tracking-[0.14em] text-[#1C1C1C] transition-colors hover:text-[#C86D51]"
            >
              Magazine
            </Link>
            <Link
              href="/#curated-shop"
              onClick={() => setActiveCategory("All")}
              className="text-xs font-medium uppercase tracking-[0.14em] text-[#1C1C1C] transition-colors hover:text-[#C86D51]"
            >
              Curated Shop
            </Link>
            <button
              type="button"
              onClick={() => handleCategoryNavigate("Living", "magazine")}
              className="cursor-pointer text-xs font-medium uppercase tracking-[0.14em] text-[#6E6A63] transition-colors hover:text-[#C86D51]"
            >
              Living
            </button>
            <button
              type="button"
              onClick={() => handleCategoryNavigate("Wellness", "magazine")}
              className="cursor-pointer text-xs font-medium uppercase tracking-[0.14em] text-[#6E6A63] transition-colors hover:text-[#C86D51]"
            >
              Wellness
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex items-center justify-center rounded-full p-2 text-[#1C1C1C] transition-colors hover:bg-[#E8E2D9]/50"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Center Editorial Masthead Logo */}
          <Link
            href="/"
            aria-label="CATASTROPHY Home"
            className="inline-flex items-center transition-opacity hover:opacity-80"
          >
            <BrandLogo size="md" />
          </Link>

          {/* Right Controls: Search, Category Filter, Saved (count) */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Live Search Modal Trigger */}
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search articles and curated products"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-transparent px-2.5 py-1.5 text-xs text-[#6E6A63] transition-colors hover:border-[#E8E2D9] hover:bg-white hover:text-[#1C1C1C]"
            >
              <Search className="h-4 w-4" />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden rounded border border-[#E8E2D9] bg-[#FAF8F5] px-1.5 py-0.5 text-[10px] text-[#6E6A63] xl:inline">
                ⌘K
              </kbd>
            </button>

            {/* Category Filter Dropdown */}
            <div ref={filterRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setFilterDropdownOpen((prev) => !prev)}
                aria-expanded={filterDropdownOpen}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E8E2D9] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1C1C] transition-colors hover:border-[#C86D51]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#C86D51]" />
                <span>{activeCategory === "All" ? "Filter" : activeCategory}</span>
                <ChevronDown className="h-3 w-3 text-[#6E6A63]" />
              </button>

              {filterDropdownOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-xl border border-[#E8E2D9] bg-white p-1.5 shadow-xl">
                  <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6E6A63]">
                    Filter by Room
                  </p>
                  {CATEGORIES.map((cat) => {
                    const isActive = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleCategoryNavigate(cat, "curated-shop")}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                          isActive
                            ? "bg-[#FAF8F5] font-semibold text-[#C86D51]"
                            : "text-[#1C1C1C] hover:bg-[#FAF8F5]"
                        }`}
                      >
                        <span>{cat}</span>
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C86D51]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Saved Finds Drawer Trigger */}
            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#1C1C1C] bg-[#1C1C1C] px-3.5 py-1.5 text-xs font-medium text-[#FAF8F5] transition-colors hover:border-[#C86D51] hover:bg-[#C86D51]"
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span className="hidden xs:inline sm:inline">Saved</span>
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FAF8F5]/20 px-1 text-[11px] font-semibold">
                {savedIds.length}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Expanded Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E8E2D9] bg-[#FAF8F5] px-4 py-4 md:hidden">
            <div className="flex flex-col space-y-3">
              <Link
                href="/#magazine"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs font-medium uppercase tracking-[0.14em] text-[#1C1C1C]"
              >
                Magazine
              </Link>
              <Link
                href="/#curated-shop"
                onClick={() => {
                  setActiveCategory("All");
                  setMobileMenuOpen(false);
                }}
                className="text-xs font-medium uppercase tracking-[0.14em] text-[#1C1C1C]"
              >
                Curated Shop
              </Link>
              <div className="pt-2">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6E6A63]">
                  Categories
                </p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryNavigate(cat, "curated-shop")}
                      className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                        activeCategory === cat
                          ? "border-[#C86D51] bg-[#C86D51] text-white"
                          : "border-[#E8E2D9] bg-white text-[#1C1C1C]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
