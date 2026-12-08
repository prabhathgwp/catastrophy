import React from "react";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { ArticlePost } from "@/data/posts";

interface ArticleCardProps {
  post: ArticlePost;
}

export function ArticleCard({ post }: ArticleCardProps) {
  return (
    <Link
      href={`/articles/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8E2D9] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
    >
      {/* Editorial 4:3 Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF8F5]">
        <img
          src={post.coverImage}
          alt={post.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-[#FAF8F5]/92 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1C1C1C] backdrop-blur-sm">
          {post.category}
        </span>
      </div>

      {/* Editorial Copy */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#6E6A63]">
          <span>{post.date}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 text-[#C86D51]" />
            {post.readTime}
          </span>
        </div>

        <h3 className="mt-3 font-serif text-xl font-medium leading-snug text-[#1C1C1C] transition-colors group-hover:text-[#C86D51] sm:text-2xl">
          {post.title}
        </h3>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#6E6A63]">
          {post.excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-[#E8E2D9]/80 pt-4 text-xs">
          <div>
            <span className="font-medium text-[#1C1C1C]">
              {post.author.name}
            </span>
            <span className="text-[#6E6A63]"> · {post.author.role}</span>
          </div>
          <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.12em] text-[#C86D51] transition-transform group-hover:translate-x-0.5">
            Read
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
