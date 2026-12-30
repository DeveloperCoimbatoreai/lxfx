import type { ProductDTO } from "@/lib/types";

export interface ProductFilterCriteria {
  categories: string[];
  concerns: string[];
  claims: string[];
  skinTypes: string[];
  query: string;
  sort: "featured" | "new-arrivals" | "best-sellers" | "price-asc" | "price-desc" | "rating";
}

export class ProductModel {
  static filterAndSort(products: ProductDTO[], criteria: ProductFilterCriteria): ProductDTO[] {
    let list = products;

    if (criteria.categories.length > 0) {
      const normalized = criteria.categories.flatMap((c) =>
        c === "Hair Care Combos" ? ["Hair Care Combos", "Hair Combos"] : [c]
      );
      list = list.filter((p) => normalized.includes(p.category));
    }
    if (criteria.concerns.length > 0) {
      const lowered = criteria.concerns.map((c) => c.toLowerCase());
      list = list.filter((p) =>
        lowered.some(
          (cLower) =>
            p.concerns.some((c) => c.toLowerCase().includes(cLower)) ||
            p.name.toLowerCase().includes(cLower) ||
            p.description.toLowerCase().includes(cLower)
        )
      );
    }
    if (criteria.claims.length > 0) {
      const lowered = criteria.claims.map((c) => c.toLowerCase());
      list = list.filter((p) =>
        lowered.every((clLower) =>
          p.claims.some((c) => c.toLowerCase().includes(clLower))
        )
      );
    }
    if (criteria.skinTypes.length > 0) {
      const lowered = criteria.skinTypes.map((t) => t.toLowerCase());
      list = list.filter((p) =>
        lowered.some((stLower) =>
          p.skinHairTypes.some((t) => t.toLowerCase().includes(stLower))
        )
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

    if (criteria.sort === "new-arrivals") {
      return [...list].sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
    }
    if (criteria.sort === "best-sellers") {
      return [...list].sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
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
