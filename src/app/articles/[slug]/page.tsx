import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { POSTS, getPostBySlug } from "@/data/posts";
import { ArticleReader } from "@/components/ArticleReader";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) {
    return { title: "Story Not Found — CATASTROPHY" };
  }
  return {
    title: `${post.title} — CATASTROPHY`,
    description: post.excerpt,
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return <ArticleReader post={post} />;
}
