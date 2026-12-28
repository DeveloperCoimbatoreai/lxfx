"use client";

import { useState } from "react";
import type { ProductDTO } from "@/lib/types";
import { useStore } from "@/context/StoreContext";

export type PdpTab = "ingredients" | "benefits" | "usage" | "when";

export function useProductDetailViewModel(product: ProductDTO) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<PdpTab>("ingredients");

  const variant = product.variants[selectedVariantIdx] || {
    label: product.size,
    price: product.price,
    mrp: product.mrp,
    size: product.size,
  };

  const wishlisted = isWishlisted(product.id);

  const incrementQty = () => setQty((q) => q + 1);
  const decrementQty = () => setQty((q) => Math.max(1, q - 1));

  const handleAddToBag = () => {
    addToCart(product, variant.size, variant.price, variant.mrp, qty);
  };

  const handleToggleWishlist = () => {
    toggleWishlist(product);
  };

  return {
    selectedVariantIdx,
    setSelectedVariantIdx,
    variant,
    qty,
    incrementQty,
    decrementQty,
    activeTab,
    setActiveTab,
    wishlisted,
    handleAddToBag,
    handleToggleWishlist,
  };
}
