"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { useReviews } from "@/lib/reviews-store";
import { Reveal } from "./reveal";

// Format an ISO date string as a human-friendly relative label (e.g. "2 weeks ago").
function relativeFromISO(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diff = Math.max(0, now - then);
  const day = 86400000;
  if (diff >= 30 * day) {
    const months = Math.round(diff / (30 * day));
    return `${months} month${months === 1 ? "" : "s"} ago`;
  }
  if (diff >= 7 * day) {
    const weeks = Math.round(diff / (7 * day));
    return `${weeks} week${weeks === 1 ? "" : "s"} ago`;
  }
  if (diff >= day) {
    const days = Math.round(diff / day);
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }
  return "Today";
}

// Build a deterministic initials avatar data URL using a coloured circle.
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.charAt(0) ?? "";
  const second = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
  return (first + second).toUpperCase();
}

export function ReviewsSection() {
  const [idx, setIdx] = useState(0);
  const [direction, setDirection] = useState(0);
  const allReviews = useReviews((s) => s.reviews);
  const reviews = useMemo(
    () =>
      allReviews
        .filter((r) => r.status === "Approved")
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [allReviews]
  );

  // Keep idx in range if the list shrinks (e.g. admin removes a review).
  const safeIdx = reviews.length === 0 ? 0 : idx % reviews.length;

  const next = useCallback(() => {
    if (reviews.length === 0) return;
    setDirection(1);
    setIdx((i) => (i + 1) % reviews.length);
  }, [reviews.length]);

  const prev = useCallback(() => {
    if (reviews.length === 0) return;
    setDirection(-1);
    setIdx((i) => (i - 1 + reviews.length) % reviews.length);
  }, [reviews.length]);

  // Auto-advance
  useEffect(() => {
    const t = setInterval(next, 6500);
    return () => clearInterval(t);
  }, [next]);

  const active = reviews[safeIdx];

  return (
    <section id="reviews" className="relative py-20 md:py-28 bg-gradient-to-b from-white to-[var(--cream)] overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-[var(--gold)]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-[var(--rose-gold)]/10 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-4 md:px-8">
        <Reveal className="text-center mb-12">
          <span className="font-serif-lux italic text-sm tracking-[0.3em] text-[var(--rose-gold)] uppercase">
            Loved by Thousands
          </span>
          <h2 className="font-display text-4xl md:text-6xl font-bold mt-2 text-[var(--deep-plum)]">
            What Clients <span className="text-gradient-gold">Say</span>
          </h2>
        </Reveal>

        <Reveal>
          <div className="relative rounded-3xl bg-white p-8 md:p-12 shadow-luxury border border-[var(--gold)]/15 overflow-hidden">
            <Quote className="absolute top-6 right-6 h-16 w-16 text-[var(--gold)]/10" />

            {reviews.length === 0 || !active ? (
              <div className="text-center py-10 text-[var(--deep-plum)]/50 text-sm">
                No reviews yet. Be the first to share your experience!
              </div>
            ) : (
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={active.id}
                custom={direction}
                initial={{ opacity: 0, x: direction * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -60 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                <div className="flex items-center gap-4 mb-5">
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--gold)] bg-gradient-to-br from-[var(--gold)]/20 to-[var(--rose-gold)]/20 font-display text-lg font-bold text-[var(--deep-plum)]"
                    aria-hidden="true"
                  >
                    {initialsOf(active.userName)}
                  </div>
                  <div>
                    <div className="font-display text-lg font-bold text-[var(--deep-plum)]">{active.userName}</div>
                    <div className="text-xs text-[var(--deep-plum)]/60">{active.serviceName} · {relativeFromISO(active.createdAt)}</div>
                  </div>
                </div>

                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < active.rating ? "fill-[var(--gold)] text-[var(--gold)]" : "text-[var(--gold)]/30"
                      }`}
                    />
                  ))}
                </div>

                <p className="font-serif-lux text-lg md:text-2xl leading-relaxed text-[var(--deep-plum)]/85 italic">
                  &ldquo;{active.text}&rdquo;
                </p>
              </motion.div>
            </AnimatePresence>
            )}

            {/* Controls */}
            {reviews.length > 0 && (
            <div className="mt-8 flex items-center justify-between">
              <div className="flex gap-1.5">
                {reviews.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setDirection(i > safeIdx ? 1 : -1);
                      setIdx(i);
                    }}
                    aria-label={`Review ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      i === safeIdx ? "w-8 bg-[var(--gold)]" : "w-1.5 bg-[var(--gold)]/30"
                    }`}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={prev}
                  aria-label="Previous"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--gold)]/30 text-[var(--deep-plum)] hover:bg-[var(--gold)]/10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={next}
                  aria-label="Next"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--gold)]/30 text-[var(--deep-plum)] hover:bg-[var(--gold)]/10"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            )}
          </div>
        </Reveal>

        {/* Google Reviews badge */}
        <Reveal className="text-center mt-8" delay={200}>
          <div className="inline-flex items-center gap-3 rounded-full bg-white border border-[var(--gold)]/20 px-5 py-3 shadow-luxury">
            <div className="flex items-center gap-1">
              <span className="font-display text-2xl font-bold text-[var(--deep-plum)]">4.9</span>
              <Star className="h-5 w-5 fill-[var(--gold)] text-[var(--gold)]" />
            </div>
            <span className="h-6 w-px bg-[var(--gold)]/20" />
            <div className="text-left">
              <div className="text-xs font-medium text-[var(--deep-plum)]">Based on 2,400+ reviews</div>
              <div className="text-[10px] text-[var(--deep-plum)]/60">Google · Instagram · Facebook</div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
