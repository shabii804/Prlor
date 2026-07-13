// ============================================================================
// Packages Store — Supabase-ready
// ----------------------------------------------------------------------------
// Local-first Zustand store persisted to localStorage. When migrating to
// Supabase, replace the in-memory CRUD actions with fetch calls to a
// `packages` table. The `ManagedPackage` shape mirrors what a Supabase row
// would look like, including `visible` and `order` for admin management.
// ============================================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { packages as SEED_PACKAGES, type Package } from "./salon-data";

export type ManagedPackage = Package & {
  visible: boolean;
  order: number;
  createdAt: string;
};

interface PackagesState {
  packages: ManagedPackage[];
  addPackage: (p: Omit<ManagedPackage, "id" | "order">) => void;
  updatePackage: (id: string, patch: Partial<ManagedPackage>) => void;
  removePackage: (id: string) => void;
  toggleVisible: (id: string) => void;
  moveUp: (id: string) => void;
  moveDown: (id: string) => void;
  reorder: (orderedIds: string[]) => void;
  visibleSorted: () => ManagedPackage[];
  resetToSeed: () => void;
}

const SEED: ManagedPackage[] = SEED_PACKAGES.map((p, i) => ({
  ...p,
  visible: true,
  order: i,
  createdAt: new Date(Date.now() - 86400000 * 30).toISOString(), // 30 days ago (not "new")
}));

export const usePackages = create<PackagesState>()(
  persist(
    (set, get) => ({
      packages: SEED,

      addPackage: (p) =>
        set((st) => ({
          packages: [
            ...st.packages,
            { ...p, id: `p-${Date.now()}`, order: st.packages.length, createdAt: new Date().toISOString() },
          ],
        })),

      updatePackage: (id, patch) =>
        set((st) => ({
          packages: st.packages.map((p) =>
            p.id === id ? { ...p, ...patch } : p
          ),
        })),

      removePackage: (id) =>
        set((st) => ({ packages: st.packages.filter((p) => p.id !== id) })),

      toggleVisible: (id) =>
        set((st) => ({
          packages: st.packages.map((p) =>
            p.id === id ? { ...p, visible: !p.visible } : p
          ),
        })),

      moveUp: (id) =>
        set((st) => {
          const sorted = [...st.packages].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((p) => p.id === id);
          if (idx <= 0) return {};
          [sorted[idx - 1], sorted[idx]] = [sorted[idx], sorted[idx - 1]];
          return { packages: sorted.map((p, i) => ({ ...p, order: i })) };
        }),

      moveDown: (id) =>
        set((st) => {
          const sorted = [...st.packages].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((p) => p.id === id);
          if (idx < 0 || idx >= sorted.length - 1) return {};
          [sorted[idx + 1], sorted[idx]] = [sorted[idx], sorted[idx + 1]];
          return { packages: sorted.map((p, i) => ({ ...p, order: i })) };
        }),

      reorder: (orderedIds) =>
        set((st) => {
          const map = new Map(st.packages.map((p) => [p.id, p]));
          const next: ManagedPackage[] = [];
          orderedIds.forEach((id, i) => {
            const p = map.get(id);
            if (p) next.push({ ...p, order: i });
          });
          st.packages.forEach((p) => {
            if (!orderedIds.includes(p.id)) {
              next.push({ ...p, order: next.length });
            }
          });
          return { packages: next };
        }),

      visibleSorted: () =>
        get()
          .packages.filter((p) => p.visible)
          .sort((a, b) => a.order - b.order),

      resetToSeed: () => set({ packages: SEED }),
    }),
    { name: "nisho-packages" }
  )
);
