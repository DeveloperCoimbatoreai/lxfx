import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { serializeProduct, type ProductDTO } from "@/lib/types";

export const HERO_BEST_SELLER_SLUGS = [
  "hyaluronic-acid-face-serum",
  "niacinamide-10-serum",
  "vitamin-c-10-face-serum",
  "sunscreen-gel-spf-50",
  "avocado-hydrating-face-wash",
  "hair-growth-serum",
];

export const getAllProductsCached = unstable_cache(
  async (): Promise<ProductDTO[]> => {
    const rows = await prisma.product.findMany({
      where: { isArchived: false },
      orderBy: [{ isBestSeller: "desc" }, { createdAt: "asc" }],
    });
    return rows.map(serializeProduct);
  },
  ["lxfx-all-products"],
  { revalidate: 120, tags: ["products"] }
);

export const getHomeDataCached = unstable_cache(
  async (): Promise<{ bestSellers: ProductDTO[]; featuredCombos: ProductDTO[] }> => {
    const [bestSellerRows, comboRows] = await Promise.all([
      prisma.product.findMany({
        where: { slug: { in: HERO_BEST_SELLER_SLUGS }, isArchived: false },
      }),
      prisma.product.findMany({
        where: { isCombo: true, isArchived: false },
        take: 4,
        orderBy: { reviewCount: "desc" },
      }),
    ]);

    const bestSellers = HERO_BEST_SELLER_SLUGS.map((slug) =>
      bestSellerRows.find((r) => r.slug === slug)
    )
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .map(serializeProduct);

    return {
      bestSellers,
      featuredCombos: comboRows.map(serializeProduct),
    };
  },
  ["lxfx-home-data"],
  { revalidate: 120, tags: ["products"] }
);

export async function getProductBySlugCached(slug: string): Promise<{
  product: ProductDTO | null;
  upsells: ProductDTO[];
}> {
  const fetcher = unstable_cache(
    async () => {
      const row = await prisma.product.findUnique({ where: { slug } });
      if (!row) return { product: null, upsells: [] };
      const upsellRows = await prisma.product.findMany({
        where: {
          isArchived: false,
          id: { not: row.id },
          isCombo: !row.isCombo ? true : undefined,
          category: row.category === "Hair Care" ? "Hair Combos" : undefined,
        },
        take: 4,
        orderBy: { reviewCount: "desc" },
      });
      return {
        product: serializeProduct(row),
        upsells: upsellRows.map(serializeProduct),
      };
    },
    [`lxfx-product-${slug}`],
    { revalidate: 120, tags: ["products"] }
  );
  return fetcher();
}
