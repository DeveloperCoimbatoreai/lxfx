"use client";

import { useMemo, useState } from "react";
import type { ProductDTO } from "@/lib/types";
import { ProductModel, type ProductFilterCriteria } from "@/models/ProductModel";

function toggleInArray(arr: string[], value: string): string[] {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
}

export function useCollectionsViewModel(
  initialProducts: ProductDTO[],
  initialCategory: string,
  initialConcern: string,
  initialQuery: string
) {
  const [categories, setCategories] = useState<string[]>(
    initialCategory && initialCategory !== "All" ? [initialCategory] : []
  );
  const [concerns, setConcerns] = useState<string[]>(
    initialConcern ? [initialConcern] : []
  );
  const [claims, setClaims] = useState<string[]>([]);
  const [skinTypes, setSkinTypes] = useState<string[]>([]);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<ProductFilterCriteria["sort"]>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleCategory = (cat: string) => {
    if (cat === "All") {
      setCategories([]);
    } else {
      setCategories((prev) => toggleInArray(prev, cat));
    }
  };

  const toggleConcern = (c: string) => setConcerns((prev) => toggleInArray(prev, c));
  const toggleClaim = (cl: string) => setClaims((prev) => toggleInArray(prev, cl));
  const toggleSkinType = (t: string) => setSkinTypes((prev) => toggleInArray(prev, t));

  const filteredProducts = useMemo(
    () =>
      ProductModel.filterAndSort(initialProducts, {
        categories,
        concerns,
        claims,
        skinTypes,
        query,
        sort,
      }),
    [initialProducts, categories, concerns, claims, skinTypes, query, sort]
  );

  const activeFilterCount =
    categories.length +
    concerns.length +
    claims.length +
    skinTypes.length +
    (query.trim() ? 1 : 0);

  function clearAll() {
    setCategories([]);
    setConcerns([]);
    setClaims([]);
    setSkinTypes([]);
    setQuery("");
  }

  return {
    categories,
    toggleCategory,
    concerns,
    toggleConcern,
    claims,
    toggleClaim,
    skinTypes,
    toggleSkinType,
    query,
    setQuery,
    sort,
    setSort,
    mobileFiltersOpen,
    setMobileFiltersOpen,
    filteredProducts,
    activeFilterCount,
    clearAll,
  };
}
