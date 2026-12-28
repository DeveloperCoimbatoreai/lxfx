import React from "react";
import { getAllProductsCached } from "@/lib/cache";
import { CollectionsClient } from "@/components/CollectionsClient";

export const revalidate = 120;

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; concern?: string; q?: string }>;
}) {
  const params = await searchParams;
  const products = await getAllProductsCached();

  return (
    <CollectionsClient
      initialProducts={products}
      initialCategory={params.category || "All"}
      initialConcern={params.concern || ""}
      initialQuery={params.q || ""}
    />
  );
}
