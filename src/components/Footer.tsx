"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useSavedFinds } from "@/context/SavedFindsContext";
import { BrandLogo } from "@/components/BrandLogo";

export function Footer() {
  const [email, setEmail] = useState("");
  const { showToast, setActiveCategory } = useSavedFinds();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast("Welcome to the CATASTROPHY Sunday Dispatch.", "saved");
    setEmail("");
  };

  return (
    <footer className="border-t border-[#E8E2D9] bg-[#F3EFE8] text-[#1C1C1C]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Masthead & Editorial Philosophy */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              aria-label="CATASTROPHY Home"
              className="inline-flex items-center transition-opacity hover:opacity-80"
            >
              <BrandLogo size="lg" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#6E6A63]">
              An independent print-inspired digital journal celebrating quiet
              architecture, tactile design objects, and thoughtful living with
              felines.
            </p>
            <p className="mt-5 text-xs leading-relaxed text-[#6E6A63]">
              <strong className="font-medium text-[#1C1C1C]">
                Amazon Affiliate Disclosure:
              </strong>{" "}
              CATASTROPHY is a participant in the Amazon Services LLC
              Associates Program. Product prices and availability are accurate
              as of publication and subject to change on Amazon.
            </p>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 lg:col-span-3">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C86D51]">
                Editorial
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#6E6A63]">
                <li>
                  <Link href="/#magazine" className="hover:text-[#1C1C1C]">
                    Latest Stories
                  </Link>
                </li>
                <li>
                  <Link
                    href="/articles/first-time-indoor-cat-starter-gear-buying-guide"
                    className="hover:text-[#1C1C1C]"
                  >
                    Starter Gear Guide
                  </Link>
                </li>
                <li>
                  <Link
                    href="/articles/best-scratching-posts-for-large-cats"
                    className="hover:text-[#1C1C1C]"
                  >
                    Scratching &amp; Living
                  </Link>
                </li>
                <li>
                  <Link
                    href="/articles/best-cat-beds-for-senior-cats"
                    className="hover:text-[#1C1C1C]"
                  >
                    Senior Cat Comfort
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C86D51]">
                Curated Shop
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#6E6A63]">
                {(["Living", "Dining", "Wellness", "Play"] as const).map(
                  (cat) => (
                    <li key={cat}>
                      <Link
                        href="/#curated-shop"
                        onClick={() => setActiveCategory(cat)}
                        className="hover:text-[#1C1C1C]"
                      >
                        {cat}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>

          {/* Sunday Dispatch Newsletter */}
          <div className="lg:col-span-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C86D51]">
              The Sunday Dispatch
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#6E6A63]">
              One calm letter every Sunday morning: architectural home tours,
              feline wellness essays, and newly vetted Amazon design finds.
            </p>
            <form onSubmit={handleSubscribe} className="mt-5 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-full border border-[#E8E2D9] bg-white px-4 py-2.5 text-xs text-[#1C1C1C] placeholder:text-[#6E6A63]/70 focus:border-[#C86D51] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#1C1C1C] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#C86D51]"
              >
                <span>Join</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#E8E2D9] pt-8 text-xs text-[#6E6A63] sm:flex-row">
          <p>© {new Date().getFullYear()} CATASTROPHY. All rights reserved.</p>
          <p className="tracking-wide">
            Crafted for calm homes & curious felines.
          </p>
        </div>
      </div>
    </footer>
  );
}
