"use client";

import React, { useEffect, useState } from "react";
import { Star, MessageSquare, CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface ProductReview {
  id: string;
  productId: string;
  customerName: string;
  rating: number;
  title: string | null;
  comment: string;
  adminReply: string | null;
  createdAt: string;
}

export function ProductReviewsSection({
  productId,
  productName,
  initialRating,
  initialReviewCount,
}: {
  productId: string;
  productName: string;
  initialRating: number;
  initialReviewCount: number;
}) {
  const { user, showToast } = useStore();
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (user?.name && !customerName) setCustomerName(user.name);
  }, [user, customerName]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/admin/reviews?productId=${encodeURIComponent(productId)}&status=APPROVED`)
      .then((r) => r.json())
      .then((data) => {
        if (active) setReviews(data.reviews || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim() || !comment.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          customerName: customerName.trim(),
          customerEmail: user?.email || null,
          rating,
          title: title.trim() || null,
          comment: comment.trim(),
        }),
      });
      if (res.ok) {
        setSubmitted(true);
        setTitle("");
        setComment("");
        showToast("Review submitted for verification");
      } else {
        showToast("Could not submit review");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const displayCount = Math.max(initialReviewCount, reviews.length);
  const displayRating =
    reviews.length > 0
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
      : initialRating;

  return (
    <section className="mt-14 pt-10 border-t border-[#F5D0D8]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Rating Summary & Write a Review Form */}
        <div className="lg:col-span-5 bg-[#FFF0F3] border border-[#F5D0D8] rounded-[10px] p-6 space-y-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
              VERIFIED CUSTOMER REVIEWS
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#2B161C] mt-1">
              {productName}
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center text-[#D48A3B]">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${s <= Math.round(displayRating) ? "fill-current" : "opacity-30"}`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-[#2B161C]">{displayRating.toFixed(1)}</span>
              <span className="text-xs text-[#6D4C55]">({displayCount} ratings)</span>
            </div>
          </div>

          {submitted ? (
            <div className="bg-white border border-[#F5D0D8] rounded-[8px] p-5 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#B85D76] mx-auto" />
              <p className="font-semibold text-sm text-[#2B161C]">Thank you for your review!</p>
              <p className="text-xs text-[#6D4C55]">
                Your review for {productName} has been submitted and will appear once approved by our team.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-xs font-semibold text-[#B85D76] underline cursor-pointer"
              >
                Write another review
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <p className="font-semibold text-[#2B161C]">Share your experience</p>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    aria-label={`Rate ${s} stars`}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        s <= rating ? "fill-[#D48A3B] text-[#D48A3B]" : "text-[#D9B8C2]"
                      }`}
                    />
                  </button>
                ))}
                <span className="text-[11px] text-[#6D4C55] ml-1">{rating} / 5</span>
              </div>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Name *"
                className="w-full px-3.5 py-2 rounded-[6px] bg-white border border-[#F5D0D8]"
              />
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Review Headline (optional)"
                className="w-full px-3.5 py-2 rounded-[6px] bg-white border border-[#F5D0D8]"
              />
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={`How did ${productName} work for your skin/hair? *`}
                className="w-full px-3.5 py-2 rounded-[6px] bg-white border border-[#F5D0D8]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-[10px] bg-[#2B161C] hover:bg-[#3F212A] text-white font-semibold transition-colors cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          )}
        </div>

        {/* Right: Scoped Approved Reviews List */}
        <div className="lg:col-span-7 space-y-4">
          {loading ? (
            <p className="text-xs text-[#6D4C55]">Loading customer reviews...</p>
          ) : reviews.length === 0 ? (
            <div className="bg-white/80 border border-[#F5D0D8] rounded-[10px] p-8 text-center space-y-2">
              <MessageSquare className="w-7 h-7 text-[#B85D76] mx-auto opacity-70" />
              <p className="font-editorial text-xl text-[#2B161C]">Be the first to review</p>
              <p className="text-xs text-[#6D4C55]">
                No written reviews for {productName} yet. Share your experience on the left.
              </p>
            </div>
          ) : (
            reviews.map((r) => (
              <div
                key={r.id}
                className="bg-white/90 border border-[#F5D0D8] rounded-[10px] p-5 space-y-2 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm text-[#2B161C]">{r.customerName}</p>
                    <div className="flex items-center gap-0.5 text-[#D48A3B] mt-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${s <= r.rating ? "fill-current" : "opacity-25"}`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-[11px] text-[#8A626D]">
                    {new Date(r.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                {r.title && <p className="font-semibold text-xs text-[#2B161C]">{r.title}</p>}
                <p className="text-xs sm:text-sm text-[#543740] leading-relaxed">{r.comment}</p>
                {r.adminReply && (
                  <div className="mt-2 bg-[#FFF0F3] border-l-2 border-[#B85D76] px-3.5 py-2 rounded-r-[6px] text-xs text-[#543740]">
                    <span className="font-semibold text-[#B85D76]">LXFX Cosmetics Reply: </span>
                    {r.adminReply}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
