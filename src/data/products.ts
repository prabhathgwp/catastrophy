import productsData from "./products.json";

export type ProductCategory = "Living" | "Dining" | "Wellness" | "Play";

export interface AffiliateProduct {
  id: string;
  slug: string;
  asin: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  currency?: string;
  priceTier: "Budget-Friendly" | "Mid-Range" | "Premium";
  badge?: "Top Pick" | "Best Budget" | "Best Premium" | "Editor's Pick";
  image: string;
  amazonUrl: string;
  shortDescription: string;
  editorNote: string;
  bestFor: string[];
  features: string[];
  whoItsFor: string;
  priceLastSyncedAt?: string;
}

export const PRICE_DISCLAIMER =
  "Prices may vary according to seasonal events, promotions, and availability on Amazon.";

export const PRODUCTS: AffiliateProduct[] = productsData as AffiliateProduct[];

export function getProductById(id: string): AffiliateProduct | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getProductsByIds(ids: string[]): AffiliateProduct[] {
  return ids
    .map((id) => getProductById(id))
    .filter((p): p is AffiliateProduct => Boolean(p));
}
