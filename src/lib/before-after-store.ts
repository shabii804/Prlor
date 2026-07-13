// ============================================================================
// Before/After Store — Supabase-ready
// ----------------------------------------------------------------------------
// Local-first Zustand store persisted to localStorage. When migrating to
// Supabase, replace the in-memory CRUD actions with fetch calls to a
// `before_after` table. The `ManagedBeforeAfter` shape mirrors what a
// Supabase row would look like, including `visible` and `order` for admin
// management.
// ============================================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { beforeAfterImages as SEED_BA } from "./salon-data";

export const TRANSFORMATION_CATEGORIES = [
  "Bridal",
  "Hair",
  "Skin",
  "Makeup",
  "Spa",
] as const;

export type TransformationCategory = (typeof TRANSFORMATION_CATEGORIES)[number];

export type ManagedBeforeAfter = {
  id: string;
  title: string;
  description: string;
  category: string;
  beforeImage: string;
  afterImage: string;
  visible: boolean;
  order: number;
};

interface BeforeAfterState {
  items: ManagedBeforeAfter[];
  addItem: (b: Omit<ManagedBeforeAfter, "id" | "order">) => void;
  updateItem: (id: string, patch: Partial<ManagedBeforeAfter>) => void;
  removeItem: (id: string) => void;
  toggleVisible: (id: string) => void;
  moveUp: (id: string) => void;
  moveDown: (id: string) => void;
  reorder: (orderedIds: string[]) => void;
  visibleSorted: () => ManagedBeforeAfter[];
  resetToSeed: () => void;
}

// Derive a sensible category from each seed item's title.
function deriveCategory(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("bridal")) return "Bridal";
  if (t.includes("hair")) return "Hair";
  if (t.includes("skin") || t.includes("glow")) return "Skin";
  if (t.includes("makeup")) return "Makeup";
  return "Spa";
}

const SEED: ManagedBeforeAfter[] = SEED_BA.map((b, i) => ({
  id: b.id,
  title: b.title,
  description: b.description,
  category: deriveCategory(b.title),
  beforeImage: b.before,
  afterImage: b.after,
  visible: true,
  order: i,
}));

export const useBeforeAfter = create<BeforeAfterState>()(
  persist(
    (set, get) => ({
      items: SEED,

      addItem: (b) =>
        set((st) => ({
          items: [...st.items, { ...b, id: `ba-${Date.now()}`, order: st.items.length }],
        })),

      updateItem: (id, patch) =>
        set((st) => ({
          items: st.items.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        })),

      removeItem: (id) =>
        set((st) => ({ items: st.items.filter((b) => b.id !== id) })),

      toggleVisible: (id) =>
        set((st) => ({
          items: st.items.map((b) =>
            b.id === id ? { ...b, visible: !b.visible } : b
          ),
        })),

      moveUp: (id) =>
        set((st) => {
          const sorted = [...st.items].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((b) => b.id === id);
          if (idx <= 0) return {};
          [sorted[idx - 1], sorted[idx]] = [sorted[idx], sorted[idx - 1]];
          return { items: sorted.map((b, i) => ({ ...b, order: i })) };
        }),

      moveDown: (id) =>
        set((st) => {
          const sorted = [...st.items].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((b) => b.id === id);
          if (idx < 0 || idx >= sorted.length - 1) return {};
          [sorted[idx + 1], sorted[idx]] = [sorted[idx], sorted[idx + 1]];
          return { items: sorted.map((b, i) => ({ ...b, order: i })) };
        }),

      reorder: (orderedIds) =>
        set((st) => {
          const map = new Map(st.items.map((b) => [b.id, b]));
          const next: ManagedBeforeAfter[] = [];
          orderedIds.forEach((id, i) => {
            const b = map.get(id);
            if (b) next.push({ ...b, order: i });
          });
          st.items.forEach((b) => {
            if (!orderedIds.includes(b.id)) {
              next.push({ ...b, order: next.length });
            }
          });
          return { items: next };
        }),

      visibleSorted: () =>
        get()
          .items.filter((b) => b.visible)
          .sort((a, b) => a.order - b.order),

      resetToSeed: () => set({ items: SEED }),
    }),
    { name: "nisho-before-after" }
  )
);
