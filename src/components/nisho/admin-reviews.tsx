"use client";

import { useState, useMemo } from "react";
import { Star, Check, X, Trash2, Quote, MessageSquare } from "lucide-react";
import { useReviews, type ReviewStatus, type Review } from "@/lib/reviews-store";

type FilterTab = "All" | ReviewStatus;

const FILTER_TABS: FilterTab[] = ["All", "Pending", "Approved", "Rejected"];

const STATUS_STYLES: Record<ReviewStatus, string> = {
  Pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Approved: "bg-green-500/15 text-green-300 border-green-500/30",
  Rejected: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric",
    });
  } catch {
    return iso;
  }
}

export function ReviewsAdmin() {
  const reviews = useReviews((s) => s.reviews);
  const updateReviewStatus = useReviews((s) => s.updateReviewStatus);
  const removeReview = useReviews((s) => s.removeReview);

  const [filter, setFilter] = useState<FilterTab>("All");

  const counts = useMemo(() => {
    const c = { All: reviews.length, Pending: 0, Approved: 0, Rejected: 0 };
    reviews.forEach((r) => {
      c[r.status]++;
    });
    return c;
  }, [reviews]);

  const filtered = useMemo(() => {
    const list = filter === "All" ? reviews : reviews.filter((r) => r.status === filter);
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [reviews, filter]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold text-cream">Reviews & Moderation</h2>
        <p className="text-xs text-cream/60">
          {reviews.length} total · {counts.Pending} pending approval
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-1.5">
        {FILTER_TABS.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === t
                ? "border-[var(--gold)]/40 bg-[var(--gold)]/15 text-[var(--gold)]"
                : "border-white/10 bg-white/5 text-cream/60 hover:bg-white/10"
            }`}
          >
            {t}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                filter === t ? "bg-[var(--gold)]/20 text-[var(--gold)]" : "bg-white/5 text-cream/50"
              }`}
            >
              {counts[t]}
            </span>
          </button>
        ))}
      </div>

      {/* Reviews list */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#241521] p-12 text-center text-sm text-cream/40">
            No reviews in this category.
          </div>
        ) : (
          filtered.map((r) => <ReviewCard key={r.id} review={r} onApprove={() => updateReviewStatus(r.id, "Approved")} onReject={() => updateReviewStatus(r.id, "Rejected")} onDelete={() => { if (confirm("Delete this review permanently?")) removeReview(r.id); }} />)
        )}
      </div>
    </div>
  );
}

function ReviewCard({
  review, onApprove, onReject, onDelete,
}: {
  review: Review;
  onApprove: () => void;
  onReject: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)]/30 to-[var(--rose-gold)]/20 text-sm font-bold text-[var(--gold)]">
          {review.userName.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="truncate text-sm font-semibold text-cream">{review.userName}</h3>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[review.status]}`}>
                  {review.status}
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-cream/60">
                <span className="text-[var(--gold)]">{review.serviceName}</span>
                <span>·</span>
                <span>{fmtDate(review.createdAt)}</span>
              </div>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-3.5 w-3.5 ${
                    star <= review.rating
                      ? "text-[var(--gold)]"
                      : "text-cream/20"
                  }`}
                  fill={star <= review.rating ? "currentColor" : "none"}
                />
              ))}
            </div>
          </div>

          <div className="mt-2 flex items-start gap-2 text-sm text-cream/80">
            <Quote className="h-3.5 w-3.5 mt-0.5 shrink-0 text-cream/30" />
            <p className="leading-relaxed">{review.text}</p>
          </div>

          {review.bookingId && (
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-cream/40">
              <MessageSquare className="h-3 w-3" />
              Linked to booking
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={onApprove}
              disabled={review.status === "Approved"}
              className="flex items-center gap-1.5 rounded-full bg-green-500/15 px-3 py-1.5 text-xs font-medium text-green-300 hover:bg-green-500/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Check className="h-3.5 w-3.5" /> Approve
            </button>
            <button
              onClick={onReject}
              disabled={review.status === "Rejected"}
              className="flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <X className="h-3.5 w-3.5" /> Reject
            </button>
            <button
              onClick={onDelete}
              aria-label="Delete review"
              className="ml-auto flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-xs font-medium text-cream/60 hover:bg-rose-500/15 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
