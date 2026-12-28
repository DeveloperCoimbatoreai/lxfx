"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2, Share2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/types";
import { AnimatedImage } from "@/components/AnimatedImage";

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart, showToast } = useStore();

  function handleShare() {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href);
      showToast("Wishlist link copied to clipboard!");
    }
  }

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#F3C8D2]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
            Saved Rituals
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#2B161C] mt-1">
            Your Wishlist ({wishlist.length})
          </h1>
        </div>
        {wishlist.length > 0 && (
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFF0F3] border border-[#EFC0CB] text-xs font-medium hover:border-[#B85D76]"
          >
            <Share2 className="w-3.5 h-3.5" /> Share Wishlist
          </button>
        )}
      </div>

      {wishlist.length === 0 ? (
        <div className="bg-[#FFF0F3] rounded-3xl p-12 text-center border border-[#F5D0D8] mt-8">
          <Heart className="w-10 h-10 text-[#B85D76] mx-auto mb-3" />
          <h2 className="font-editorial text-2xl text-[#2B161C]">No saved items yet</h2>
          <p className="text-xs text-[#75525C] mt-1">
            Tap the heart icon on any LXFX product or combo to save it for later.
          </p>
          <Link
            href="/collections"
            className="mt-5 inline-block px-6 py-2.5 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-medium"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
          {wishlist.map((p, idx) => (
            <div
              key={p.id}
              style={{ animationDelay: `${idx * 60}ms` }}
              className="lxfx-card-enter bg-[#FFF0F3] rounded-2xl border border-[#F5D0D8] overflow-hidden flex flex-col"
            >
              <Link href={`/products/${p.slug}`} className="aspect-square bg-[#FFE4EA] block overflow-hidden">
                <AnimatedImage
                  src={p.image}
                  alt={p.name}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <Link href={`/products/${p.slug}`} className="text-sm font-semibold text-[#2B161C] hover:text-[#B85D76] line-clamp-2">
                    {p.name}
                  </Link>
                  <p className="text-xs text-[#8A626D] mt-0.5">{p.size}</p>
                  <p className="text-sm font-bold text-[#2B161C] mt-2">{formatINR(p.price)}</p>
                </div>
                <div className="flex gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className="flex-1 py-2 px-3 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-medium hover:bg-[#4A2530] flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Move to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(p)}
                    className="p-2 rounded-full border border-[#EBBAC6] hover:bg-white text-[#75525C]"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
