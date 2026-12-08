"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, ShoppingBag, User } from "lucide-react";
import { ArticlePost, POSTS } from "@/data/posts";
import { getProductById, getProductsByIds } from "@/data/products";
import { AffiliateProductCard } from "@/components/AffiliateProductCard";
import { ArticleCard } from "@/components/ArticleCard";

interface ArticleReaderProps {
  post: ArticlePost;
}

export function ArticleReader({ post }: ArticleReaderProps) {
  const sidebarProducts = getProductsByIds(post.featuredProductIds);
  const relatedPosts = POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <article className="pb-24">
      {/* Editorial Article Header */}
      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <Link
          href="/#magazine"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#6E6A63] transition-colors hover:text-[#C86D51]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Magazine</span>
        </Link>

        <div className="mt-8 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C86D51]">
            {post.issueNumber}
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl font-serif text-3xl font-medium leading-[1.15] text-[#1C1C1C] sm:text-5xl">
            {post.title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#6E6A63] sm:text-lg">
            {post.subtitle}
          </p>

          {/* Meta Bar: Author, Date, Reading Time */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-y border-[#E8E2D9] py-4 text-xs text-[#6E6A63]">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-[#C86D51]" />
              <strong className="font-medium text-[#1C1C1C]">
                {post.author.name}
              </strong>
              <span>— {post.author.role}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#C86D51]" />
              {post.date}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#C86D51]" />
              {post.readTime}
            </span>
          </div>
        </div>
      </div>

      {/* Hero Editorial Cover Photo */}
      <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-[#E8E2D9] bg-white">
          <img
            src={post.coverImage}
            alt={post.title}
            className="max-h-[580px] w-full object-cover"
          />
        </div>
      </div>

      {/* Main Content + Sticky Right Sidebar */}
      <div className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Article Body (8 cols) */}
          <div className="lg:col-span-8">
            <div className="mx-auto max-w-2xl lg:mx-0">
              {post.sections.map((section, idx) => {
                const embeddedProduct = section.embeddedProductId
                  ? getProductById(section.embeddedProductId)
                  : undefined;

                return (
                  <section key={idx} className="mb-10">
                    {section.heading && (
                      <h2 className="mb-4 font-serif text-2xl font-medium text-[#1C1C1C] sm:text-3xl">
                        {section.heading}
                      </h2>
                    )}

                    <div className="space-y-5 text-base leading-[1.85] text-[#1C1C1C]/90">
                      {section.paragraphs.map((para, pIdx) => (
                        <p
                          key={pIdx}
                          className={
                            idx === 0 && pIdx === 0
                              ? "first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-[0.85] first-letter:text-[#C86D51]"
                              : ""
                          }
                        >
                          {para}
                        </p>
                      ))}
                    </div>

                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="mt-5 space-y-2.5 pl-5 text-base leading-[1.75] text-[#1C1C1C]/90 list-disc marker:text-[#C86D51]">
                        {section.bullets.map((item, bIdx) => (
                          <li key={bIdx}>{item}</li>
                        ))}
                      </ul>
                    )}

                    {((section.pros && section.pros.length > 0) ||
                      (section.cons && section.cons.length > 0)) && (
                      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {section.pros && section.pros.length > 0 && (
                          <div className="rounded-2xl border border-[#E8E2D9] bg-white p-5">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C86D51]">
                              Pros
                            </p>
                            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#1C1C1C]/90">
                              {section.pros.map((pro, pIdx) => (
                                <li key={pIdx} className="flex gap-2">
                                  <span className="text-[#C86D51]">+</span>
                                  <span>{pro}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {section.cons && section.cons.length > 0 && (
                          <div className="rounded-2xl border border-[#E8E2D9] bg-[#F7F3EC] p-5">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6E6A63]">
                              Cons
                            </p>
                            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#6E6A63]">
                              {section.cons.map((con, cIdx) => (
                                <li key={cIdx} className="flex gap-2">
                                  <span>−</span>
                                  <span>{con}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {section.faqs && section.faqs.length > 0 && (
                      <div className="mt-4 space-y-4">
                        {section.faqs.map((faq, fIdx) => (
                          <div
                            key={fIdx}
                            className="rounded-2xl border border-[#E8E2D9] bg-white p-5"
                          >
                            <h3 className="font-serif text-lg font-medium text-[#1C1C1C]">
                              {faq.q}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-[#6E6A63]">
                              {faq.a}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.pullQuote && (
                      <blockquote className="my-10 border-l-2 border-[#C86D51] pl-6 font-serif text-xl italic leading-relaxed text-[#1C1C1C] sm:text-2xl">
                        “{section.pullQuote}”
                      </blockquote>
                    )}

                    {/* Inline "Shop This Article" Affiliate Product Card */}
                    {embeddedProduct && (
                      <AffiliateProductCard
                        product={embeddedProduct}
                        variant="inline"
                      />
                    )}
                  </section>
                );
              })}

              {/* End-of-Article Affiliate Disclosure */}
              <div className="mt-12 rounded-2xl border border-[#E8E2D9] bg-[#F4F0E9] p-5 text-xs leading-relaxed text-[#6E6A63]">
                <strong className="font-semibold text-[#1C1C1C]">
                  Editorial Note:
                </strong>{" "}
                Every piece featured in CATASTROPHY is independently
                selected by our editors. When you purchase through our Amazon
                links, we may earn a small affiliate commission at no extra cost
                to you.
              </div>
            </div>
          </div>

          {/* Sticky Right-Hand Sidebar: Featured in This Story (4 cols) */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-2xl border border-[#E8E2D9] bg-[#F7F3EC] p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-3.5">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-[#C86D51]" />
                  <h3 className="font-serif text-lg font-medium text-[#1C1C1C]">
                    Featured in This Story
                  </h3>
                </div>
                <span className="text-[11px] font-medium text-[#6E6A63]">
                  {sidebarProducts.length} items
                </span>
              </div>

              <div className="mt-4 space-y-3.5">
                {sidebarProducts.map((product) => (
                  <AffiliateProductCard
                    key={product.id}
                    product={product}
                    variant="sidebar"
                  />
                ))}
              </div>

              <p className="mt-4 text-center text-[10px] text-[#6E6A63]">
                Prices & availability verified on Amazon. Save items to compare
                later.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Continue Reading Section */}
      <section className="mx-auto mt-24 max-w-7xl border-t border-[#E8E2D9] px-4 pt-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C86D51]">
              Continue Reading
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#1C1C1C]">
              More from CATASTROPHY
            </h2>
          </div>
          <Link
            href="/#magazine"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6E6A63] hover:text-[#C86D51]"
          >
            View All Stories →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {relatedPosts.map((related) => (
            <ArticleCard key={related.slug} post={related} />
          ))}
        </div>
      </section>
    </article>
  );
}
