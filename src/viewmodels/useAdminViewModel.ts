"use client";

import { useState, useCallback } from "react";
import type { ProductDTO } from "@/lib/types";

export interface HomepageBlockDTO {
  id: string;
  sectionKey: string;
  title: string;
  subtitle: string | null;
  eyebrow: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  image: string | null;
  sortOrder: number;
  isVisible: boolean;
  status: string;
  updatedBy: string | null;
  updatedAt: string;
}

export interface CmsContentDTO {
  id: string;
  key: string;
  category: string;
  title: string;
  body: string;
  status: string;
  updatedBy: string | null;
  updatedAt: string;
}

export interface OfferDTO {
  id: string;
  title: string;
  subtitle: string | null;
  bannerText: string | null;
  discountType: string;
  discountValue: number;
  bundleRule: string | null;
  targetScope?: string;
  targetValue?: string | null;
  freebieText?: string | null;
  startDate: string | null;
  endDate: string | null;
  isActive: boolean;
  updatedBy: string | null;
  updatedAt: string;
}

export interface CouponDTO {
  id: string;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  minOrderValue: number;
  targetScope?: string;
  targetValue?: string | null;
  usageLimit: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  updatedBy: string | null;
  updatedAt: string;
}

export interface ReviewDTO {
  id: string;
  productId: string;
  product?: { id: string; name: string; slug: string };
  customerName: string;
  customerEmail: string | null;
  rating: number;
  title: string | null;
  comment: string;
  status: string;
  adminReply: string | null;
  repliedBy: string | null;
  repliedAt: string | null;
  createdAt: string;
}

export function useAdminViewModel(initial: {
  products: ProductDTO[];
  homepageBlocks: HomepageBlockDTO[];
  cmsItems: CmsContentDTO[];
  offers: OfferDTO[];
  coupons: CouponDTO[];
  reviews: ReviewDTO[];
}) {
  const [products, setProducts] = useState<ProductDTO[]>(initial.products);
  const [homepageBlocks, setHomepageBlocks] = useState<HomepageBlockDTO[]>(initial.homepageBlocks);
  const [cmsItems, setCmsItems] = useState<CmsContentDTO[]>(initial.cmsItems);
  const [offers, setOffers] = useState<OfferDTO[]>(initial.offers);
  const [coupons, setCoupons] = useState<CouponDTO[]>(initial.coupons);
  const [reviews, setReviews] = useState<ReviewDTO[]>(initial.reviews);
  const [busy, setBusy] = useState(false);

  // Homepage Manager
  const saveHomepageBlock = useCallback(async (payload: Partial<HomepageBlockDTO>) => {
    setBusy(true);
    try {
      const method = payload.id ? "PATCH" : "POST";
      const res = await fetch("/api/admin/homepage", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return null;
      const { block } = await res.json();
      setHomepageBlocks((prev) =>
        payload.id ? prev.map((b) => (b.id === block.id ? block : b)) : [...prev, block]
      );
      return block as HomepageBlockDTO;
    } finally {
      setBusy(false);
    }
  }, []);

  const deleteHomepageBlock = useCallback(async (id: string) => {
    const res = await fetch(`/api/admin/homepage?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) setHomepageBlocks((prev) => prev.filter((b) => b.id !== id));
    return res.ok;
  }, []);

  // CMS Content
  const saveCmsItem = useCallback(async (payload: Partial<CmsContentDTO>) => {
    setBusy(true);
    try {
      const method = payload.id ? "PATCH" : "POST";
      const res = await fetch("/api/admin/cms", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return null;
      const { item } = await res.json();
      setCmsItems((prev) =>
        prev.some((c) => c.id === item.id)
          ? prev.map((c) => (c.id === item.id ? item : c))
          : [item, ...prev]
      );
      return item as CmsContentDTO;
    } finally {
      setBusy(false);
    }
  }, []);

  const deleteCmsItem = useCallback(async (id: string) => {
    const res = await fetch(`/api/admin/cms?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) setCmsItems((prev) => prev.filter((c) => c.id !== id));
    return res.ok;
  }, []);

  // Offers
  const saveOffer = useCallback(async (payload: Partial<OfferDTO>) => {
    setBusy(true);
    try {
      const method = payload.id ? "PATCH" : "POST";
      const res = await fetch("/api/admin/offers", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return null;
      const { offer } = await res.json();
      setOffers((prev) =>
        payload.id ? prev.map((o) => (o.id === offer.id ? offer : o)) : [offer, ...prev]
      );
      return offer as OfferDTO;
    } finally {
      setBusy(false);
    }
  }, []);

  const deleteOffer = useCallback(async (id: string) => {
    const res = await fetch(`/api/admin/offers?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) setOffers((prev) => prev.filter((o) => o.id !== id));
    return res.ok;
  }, []);

  // Coupons
  const saveCoupon = useCallback(async (payload: Partial<CouponDTO>) => {
    setBusy(true);
    try {
      const method = payload.id ? "PATCH" : "POST";
      const res = await fetch("/api/admin/coupons", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return null;
      const { coupon } = await res.json();
      setCoupons((prev) =>
        payload.id ? prev.map((c) => (c.id === coupon.id ? coupon : c)) : [coupon, ...prev]
      );
      return coupon as CouponDTO;
    } finally {
      setBusy(false);
    }
  }, []);

  const deleteCoupon = useCallback(async (id: string) => {
    const res = await fetch(`/api/admin/coupons?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) setCoupons((prev) => prev.filter((c) => c.id !== id));
    return res.ok;
  }, []);

  // Reviews
  const moderateReview = useCallback(
    async (id: string, update: { status?: string; adminReply?: string }) => {
      setBusy(true);
      try {
        const res = await fetch("/api/admin/reviews", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, ...update }),
        });
        if (!res.ok) return null;
        const { review } = await res.json();
        setReviews((prev) => prev.map((r) => (r.id === review.id ? review : r)));
        return review as ReviewDTO;
      } finally {
        setBusy(false);
      }
    },
    []
  );

  const deleteReview = useCallback(async (id: string) => {
    const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) setReviews((prev) => prev.filter((r) => r.id !== id));
    return res.ok;
  }, []);

  return {
    products,
    setProducts,
    homepageBlocks,
    cmsItems,
    offers,
    coupons,
    reviews,
    busy,
    saveHomepageBlock,
    deleteHomepageBlock,
    saveCmsItem,
    deleteCmsItem,
    saveOffer,
    deleteOffer,
    saveCoupon,
    deleteCoupon,
    moderateReview,
    deleteReview,
  };
}
