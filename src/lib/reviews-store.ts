// ============================================================================
// Reviews Store — Supabase-ready
// ----------------------------------------------------------------------------
// Local-first Zustand store persisted to localStorage. When migrating to
// Supabase, replace the in-memory CRUD actions with fetch calls to a
// `reviews` table. The `Review` shape mirrors what a Supabase row would
// look like, including a moderation `status` field (Pending/Approved/Rejected).
// ============================================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { reviews as SEED_REVIEWS } from "./salon-data";
import { useBookings } from "./bookings-store";

export type ReviewStatus = "Pending" | "Approved" | "Rejected";

export type Review = {
  id: string;
  userId: string;
  userName: string;
  bookingId?: string;
  serviceId: string;
  serviceName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  status: ReviewStatus;
  createdAt: string;
};

interface ReviewsState {
  reviews: Review[];
  addReview: (
    r: Omit<Review, "id" | "createdAt"> & { status?: ReviewStatus }
  ) => void;
  updateReviewStatus: (id: string, status: ReviewStatus) => void;
  removeReview: (id: string) => void;
  approvedReviews: () => Review[];
  userReviews: (userId: string) => Review[];
  canReviewBooking: (bookingId: string, userId: string) => boolean;
  resetToSeed: () => void;
}

// Map a free-text service name from the seed reviews back to its service id.
function serviceIdFromName(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("bridal makeup")) return "s1";
  if (n.includes("keratin")) return "s2";
  if (n.includes("hydra")) return "s3";
  if (n.includes("balayage")) return "s8";
  if (n.includes("pre-bridal")) return "s12";
  if (n.includes("party")) return "s7";
  if (n.includes("diamond")) return "s9";
  if (n.includes("nail")) return "s10";
  if (n.includes("mehndi")) return "s11";
  if (n.includes("manicure") || n.includes("pedicure")) return "s4";
  if (n.includes("hair spa")) return "s5";
  if (n.includes("wax")) return "s6";
  return "s1";
}

// Convert human-readable relative dates ("2 weeks ago") to ISO timestamps.
function dateFromRelative(rel: string): string {
  const now = Date.now();
  const day = 86400000;
  const r = rel.toLowerCase();
  if (r.includes("month")) return new Date(now - 30 * day).toISOString();
  if (r.includes("week")) {
    const weeks = parseInt(r, 10) || 1;
    return new Date(now - weeks * 7 * day).toISOString();
  }
  if (r.includes("day")) {
    const days = parseInt(r, 10) || 1;
    return new Date(now - days * day).toISOString();
  }
  return new Date(now - day).toISOString();
}

const SEED: Review[] = SEED_REVIEWS.map((r, i) => ({
  id: r.id,
  userId: `seed-u-${i + 1}`,
  userName: r.name,
  bookingId: undefined,
  serviceId: serviceIdFromName(r.service),
  serviceName: r.service,
  rating: r.rating as Review["rating"],
  text: r.text,
  status: "Approved",
  createdAt: dateFromRelative(r.date),
}));

export const useReviews = create<ReviewsState>()(
  persist(
    (set, get) => ({
      reviews: SEED,

      addReview: (r) =>
        set((st) => ({
          reviews: [
            {
              ...r,
              status: r.status ?? "Pending",
              id: `r-${Date.now()}`,
              createdAt: new Date().toISOString(),
            },
            ...st.reviews,
          ],
        })),

      updateReviewStatus: (id, status) =>
        set((st) => ({
          reviews: st.reviews.map((r) =>
            r.id === id ? { ...r, status } : r
          ),
        })),

      removeReview: (id) =>
        set((st) => ({ reviews: st.reviews.filter((r) => r.id !== id) })),

      approvedReviews: () =>
        get()
          .reviews.filter((r) => r.status === "Approved")
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),

      userReviews: (userId) =>
        get()
          .reviews.filter((r) => r.userId === userId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),

      canReviewBooking: (bookingId, userId) => {
        const booking = useBookings
          .getState()
          .bookings.find((b) => b.id === bookingId);
        if (!booking) return false;
        if (booking.status !== "Completed") return false;
        const existing = get().reviews.find(
          (r) => r.bookingId === bookingId && r.userId === userId
        );
        return !existing;
      },

      resetToSeed: () => set({ reviews: SEED }),
    }),
    { name: "nisho-reviews" }
  )
);
