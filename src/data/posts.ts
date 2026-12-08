import postsData from "./posts.json";

export type ArticleCategory = "Living" | "Wellness" | "Dining" | "Play";

export interface ArticleFaq {
  q: string;
  a: string;
}

export interface ArticleSection {
  heading?: string;
  paragraphs: string[];
  bullets?: string[];
  pros?: string[];
  cons?: string[];
  pullQuote?: string;
  embeddedProductId?: string;
  faqs?: ArticleFaq[];
}

export interface ArticlePost {
  slug: string;
  issueNumber: string;
  title: string;
  subtitle: string;
  category: ArticleCategory;
  author: {
    name: string;
    role: string;
  };
  date: string;
  publishedDate: string;
  readTime: string;
  coverImage: string;
  featured?: boolean;
  excerpt: string;
  featuredProductIds: string[];
  sections: ArticleSection[];
}

export const POSTS: ArticlePost[] = postsData as ArticlePost[];

export function getPostBySlug(slug: string): ArticlePost | undefined {
  return POSTS.find((p) => p.slug === slug);
}
