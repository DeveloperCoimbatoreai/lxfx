import React from "react";
import { getAllProductsCached } from "@/lib/cache";
import { prisma } from "@/lib/prisma";
import { CollectionsClient, type RefineOptionsConfig } from "@/components/CollectionsClient";

export const revalidate = 60;

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; concern?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [products, refineCms] = await Promise.all([
    getAllProductsCached(),
    prisma.cmsContent.findUnique({ where: { key: "refine_by_filters" } }),
  ]);

  let refineOptions: RefineOptionsConfig | undefined;
  if (refineCms?.body) {
    try {
      refineOptions = JSON.parse(refineCms.body) as RefineOptionsConfig;
    } catch {
      // fallback to defaults
    }
  }

  return (
    <CollectionsClient
      initialProducts={products}
      initialCategory={params.category || "All"}
      initialConcern={params.concern || ""}
      initialQuery={params.q || ""}
      refineOptions={refineOptions}
    />
  );
}
