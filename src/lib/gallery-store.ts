// ============================================================================
// Gallery Store — Supabase-ready
// ----------------------------------------------------------------------------
// Local-first Zustand store persisted to localStorage. When migrating to
// Supabase, replace the in-memory CRUD actions with fetch calls to a
// `gallery` table. The `ManagedGalleryItem` shape mirrors what a Supabase
// row would look like, including `visible` and `order` for admin management.
// ============================================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { bridalGallery as SEED_GALLERY, type GalleryItem } from "./salon-data";

export const GALLERY_CATEGORIES = [
  "Mehndi",
  "Mayun",
  "Nikkah",
  "Baraat",
  "Walima",
  "Engagement",
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export type ManagedGalleryItem = GalleryItem & {
  visible: boolean;
  order: number;
};

interface GalleryState {
  items: ManagedGalleryItem[];
  addItem: (g: Omit<ManagedGalleryItem, "id" | "order">) => void;
  updateItem: (id: string, patch: Partial<ManagedGalleryItem>) => void;
  removeItem: (id: string) => void;
  toggleVisible: (id: string) => void;
  moveUp: (id: string) => void;
  moveDown: (id: string) => void;
  reorder: (orderedIds: string[]) => void;
  visibleSorted: () => ManagedGalleryItem[];
  resetToSeed: () => void;
}

const SEED: ManagedGalleryItem[] = SEED_GALLERY.map((g, i) => ({
  ...g,
  visible: true,
  order: i,
}));

export const useGallery = create<GalleryState>()(
  persist(
    (set, get) => ({
      items: SEED,

      addItem: (g) =>
        set((st) => ({
          items: [...st.items, { ...g, id: `g-${Date.now()}`, order: st.items.length }],
        })),

      updateItem: (id, patch) =>
        set((st) => ({
          items: st.items.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        })),

      removeItem: (id) =>
        set((st) => ({ items: st.items.filter((g) => g.id !== id) })),

      toggleVisible: (id) =>
        set((st) => ({
          items: st.items.map((g) =>
            g.id === id ? { ...g, visible: !g.visible } : g
          ),
        })),

      moveUp: (id) =>
        set((st) => {
          const sorted = [...st.items].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((g) => g.id === id);
          if (idx <= 0) return {};
          [sorted[idx - 1], sorted[idx]] = [sorted[idx], sorted[idx - 1]];
          return { items: sorted.map((g, i) => ({ ...g, order: i })) };
        }),

      moveDown: (id) =>
        set((st) => {
          const sorted = [...st.items].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((g) => g.id === id);
          if (idx < 0 || idx >= sorted.length - 1) return {};
          [sorted[idx + 1], sorted[idx]] = [sorted[idx], sorted[idx + 1]];
          return { items: sorted.map((g, i) => ({ ...g, order: i })) };
        }),

      reorder: (orderedIds) =>
        set((st) => {
          const map = new Map(st.items.map((g) => [g.id, g]));
          const next: ManagedGalleryItem[] = [];
          orderedIds.forEach((id, i) => {
            const g = map.get(id);
            if (g) next.push({ ...g, order: i });
          });
          st.items.forEach((g) => {
            if (!orderedIds.includes(g.id)) {
              next.push({ ...g, order: next.length });
            }
          });
          return { items: next };
        }),

      visibleSorted: () =>
        get()
          .items.filter((g) => g.visible)
          .sort((a, b) => a.order - b.order),

      resetToSeed: () => set({ items: SEED }),
    }),
    { name: "nisho-gallery" }
  )
);
