"use client";

import { useMemo, useState } from "react";
import type { ProductDTO } from "@/lib/types";
import { ProductModel, type ProductFilterCriteria } from "@/models/ProductModel";

export function useCollectionsViewModel(
  initialProducts: ProductDTO[],
  initialCategory: string,
  initialConcern: string,
  initialQuery: string
) {
  const [category, setCategory] = useState(initialCategory);
  const [concern, setConcern] = useState(initialConcern);
  const [claim, setClaim] = useState("");
  const [skinType, setSkinType] = useState("");
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<ProductFilterCriteria["sort"]>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredProducts = useMemo(
    () =>
      ProductModel.filterAndSort(initialProducts, {
        category,
        concern,
        claim,
        skinType,
        query,
        sort,
      }),
    [initialProducts, category, concern, claim, skinType, query, sort]
  );

  const activeFilterCount = [
    category !== "All",
    Boolean(concern),
    Boolean(claim),
    Boolean(skinType),
    Boolean(query.trim()),
  ].filter(Boolean).length;

  function clearAll() {
    setCategory("All");
    setConcern("");
    setClaim("");
    setSkinType("");
    setQuery("");
  }

  return {
    category,
    setCategory,
    concern,
    setConcern,
    claim,
    setClaim,
    skinType,
    setSkinType,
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
