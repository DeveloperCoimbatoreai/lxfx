import React from "react";
import { notFound } from "next/navigation";
import { getProductBySlugCached } from "@/lib/cache";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const revalidate = 120;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { product, upsells } = await getProductBySlugCached(slug);
  if (!product) notFound();

  return <ProductDetailClient product={product} upsells={upsells} />;
}
