import React from "react";
import { getAllProductsCached } from "@/lib/cache";
import { FaceRevealStudio } from "@/components/FaceRevealStudio";

export const revalidate = 120;

const FEATURED_STUDIO_SLUGS = [
  "hyaluronic-acid-face-serum",
  "niacinamide-10-serum",
  "vitamin-c-10-face-serum",
  "sunscreen-gel-spf-50",
  "avocado-hydrating-face-wash",
  "hair-growth-serum",
  "hydration-protection-combo",
  "glow-protect-combo",
];

export default async function FaceRevealStudioPage() {
  const allProducts = await getAllProductsCached();
  const featured = FEATURED_STUDIO_SLUGS.map((slug) =>
    allProducts.find((p) => p.slug === slug)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const studioProducts = featured.length > 0 ? featured : allProducts.slice(0, 8);

  return <FaceRevealStudio products={studioProducts} />;
}
