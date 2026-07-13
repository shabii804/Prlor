// ============================================================================
// Staff Store — Supabase-ready
// ----------------------------------------------------------------------------
// Local-first Zustand store persisted to localStorage. When migrating to
// Supabase, replace the in-memory CRUD actions with fetch calls to a
// `staff` table. The `ManagedStaff` shape mirrors what a Supabase row
// would look like, including `visible` and `order` for admin management.
// ============================================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { staff as SEED_STAFF, type Staff } from "./salon-data";

export type ManagedStaff = Staff & {
  visible: boolean;
  order: number;
};

interface StaffState {
  staff: ManagedStaff[];
  addStaff: (s: Omit<ManagedStaff, "id" | "order">) => void;
  updateStaff: (id: string, patch: Partial<ManagedStaff>) => void;
  removeStaff: (id: string) => void;
  toggleVisible: (id: string) => void;
  moveUp: (id: string) => void;
  moveDown: (id: string) => void;
  reorder: (orderedIds: string[]) => void;
  visibleSorted: () => ManagedStaff[];
  resetToSeed: () => void;
}

const SEED: ManagedStaff[] = SEED_STAFF.map((s, i) => ({
  ...s,
  visible: true,
  order: i,
}));

export const useStaff = create<StaffState>()(
  persist(
    (set, get) => ({
      staff: SEED,

      addStaff: (s) =>
        set((st) => ({
          staff: [...st.staff, { ...s, id: `st-${Date.now()}`, order: st.staff.length }],
        })),

      updateStaff: (id, patch) =>
        set((st) => ({
          staff: st.staff.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        })),

      removeStaff: (id) =>
        set((st) => ({ staff: st.staff.filter((s) => s.id !== id) })),

      toggleVisible: (id) =>
        set((st) => ({
          staff: st.staff.map((s) =>
            s.id === id ? { ...s, visible: !s.visible } : s
          ),
        })),

      moveUp: (id) =>
        set((st) => {
          const sorted = [...st.staff].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((s) => s.id === id);
          if (idx <= 0) return {};
          [sorted[idx - 1], sorted[idx]] = [sorted[idx], sorted[idx - 1]];
          return { staff: sorted.map((s, i) => ({ ...s, order: i })) };
        }),

      moveDown: (id) =>
        set((st) => {
          const sorted = [...st.staff].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((s) => s.id === id);
          if (idx < 0 || idx >= sorted.length - 1) return {};
          [sorted[idx + 1], sorted[idx]] = [sorted[idx], sorted[idx + 1]];
          return { staff: sorted.map((s, i) => ({ ...s, order: i })) };
        }),

      reorder: (orderedIds) =>
        set((st) => {
          const map = new Map(st.staff.map((s) => [s.id, s]));
          const next: ManagedStaff[] = [];
          orderedIds.forEach((id, i) => {
            const s = map.get(id);
            if (s) next.push({ ...s, order: i });
          });
          st.staff.forEach((s) => {
            if (!orderedIds.includes(s.id)) {
              next.push({ ...s, order: next.length });
            }
          });
          return { staff: next };
        }),

      visibleSorted: () =>
        get()
          .staff.filter((s) => s.visible)
          .sort((a, b) => a.order - b.order),

      resetToSeed: () => set({ staff: SEED }),
    }),
    { name: "nisho-staff" }
  )
);
