import type { ProductDTO } from "@/lib/types";

export interface ProductFilterCriteria {
  category: string;
  concern: string;
  claim: string;
  skinType: string;
  query: string;
  sort: "featured" | "price-asc" | "price-desc" | "rating";
}

export class ProductModel {
  static filterAndSort(products: ProductDTO[], criteria: ProductFilterCriteria): ProductDTO[] {
    let list = products;

    if (criteria.category && criteria.category !== "All") {
      list = list.filter((p) => p.category === criteria.category);
    }
    if (criteria.concern) {
      const cLower = criteria.concern.toLowerCase();
      list = list.filter(
        (p) =>
          p.concerns.some((c) => c.toLowerCase().includes(cLower)) ||
          p.name.toLowerCase().includes(cLower)
      );
    }
    if (criteria.claim) {
      const clLower = criteria.claim.toLowerCase();
      list = list.filter((p) =>
        p.claims.some((c) => c.toLowerCase().includes(clLower))
      );
    }
    if (criteria.skinType) {
      const stLower = criteria.skinType.toLowerCase();
      list = list.filter((p) =>
        p.skinHairTypes.some((t) => t.toLowerCase().includes(stLower))
      );
    }
    if (criteria.query.trim()) {
      const q = criteria.query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.subtitle?.toLowerCase().includes(q) ?? false) ||
          p.ingredients.some((i) => i.name.toLowerCase().includes(q)) ||
          p.concerns.some((c) => c.toLowerCase().includes(q))
      );
    }

    if (criteria.sort === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (criteria.sort === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (criteria.sort === "rating") {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }
}
