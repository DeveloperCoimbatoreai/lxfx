"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search, X, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { ProductDTO } from "@/lib/types";
import { formatINR } from "@/lib/types";
import { AnimatedImage } from "./AnimatedImage";

const QUICK_SEARCHES = [
  "Hyaluronic",
  "Niacinamide",
  "Vitamin C",
  "Sunscreen",
  "Retinol",
  "Hair Growth",
  "Combo",
];

export function SearchDrawer() {
  const { searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(query.trim())}`
        );
        if (res.ok) {
          const data = await res.json();
          setResults((data.products || []).slice(0, 8));
        }
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={() => setSearchOpen(false)}
      />
      <div className="relative w-full max-w-2xl bg-[#FFF7F8] rounded-3xl shadow-2xl border border-[#F3C8D2] overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#F3C8D2]">
          <Search className="w-5 h-5 text-[#B85D76]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product, ingredient (e.g. Niacinamide), or concern..."
            className="flex-1 bg-transparent text-sm text-[#2B161C] placeholder:text-[#8E8279] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="p-1.5 rounded-full hover:bg-[#FFF0F3]"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[65vh] overflow-y-auto">
          <div className="flex flex-wrap gap-2 mb-5">
            {QUICK_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="px-3 py-1 rounded-full bg-[#FFF0F3] border border-[#F3C8D2] text-xs text-[#593A43] hover:border-[#B85D76]"
              >
                {term}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="text-xs text-[#8E8279] py-6 text-center">Searching catalog...</p>
          ) : results.length === 0 ? (
            <p className="text-xs text-[#8E8279] py-6 text-center">
              No matching formulas found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {results.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FFF0F3] hover:bg-[#FFE4EA] transition-colors"
                >
                  <AnimatedImage
                    src={p.image}
                    alt={p.name}
                    containerClassName="w-14 h-14 rounded-xl bg-white shrink-0"
                    className="w-full h-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#2B161C] truncate">{p.name}</p>
                    <p className="text-[11px] text-[#8A626D]">{p.category} • {p.size}</p>
                    <p className="text-xs font-bold text-[#2B161C] mt-0.5">{formatINR(p.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-[#F3C8D2] flex justify-end">
            <Link
              href={query ? `/collections?q=${encodeURIComponent(query)}` : "/collections"}
              onClick={() => setSearchOpen(false)}
              className="text-xs font-semibold text-[#2B161C] hover:text-[#B85D76] flex items-center gap-1"
            >
              View all matching products <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
