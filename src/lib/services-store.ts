// ============================================================================
// Services Store — Supabase-ready
// ----------------------------------------------------------------------------
// Local-first Zustand store persisted to localStorage. When migrating to
// Supabase, replace the in-memory CRUD actions with fetch calls to a
// `services` table. The `ManagedService` shape mirrors what a Supabase row
// would look like, including `visible` and `order` for admin management.
// ============================================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { services as SEED_SERVICES, type Service } from "./salon-data";

export const SERVICE_CATEGORIES = [
  "Bridal",
  "Hair",
  "Facial",
  "Makeup",
  "Nails",
  "Waxing",
  "Spa",
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export type ManagedService = Service & {
  visible: boolean;
  order: number;
  createdAt: string;
  gallery: string[]; // multiple images/videos (URLs or base64 data URLs)
};

interface ServicesState {
  services: ManagedService[];
  addService: (s: Omit<ManagedService, "id" | "order">) => void;
  updateService: (id: string, patch: Partial<ManagedService>) => void;
  removeService: (id: string) => void;
  toggleVisible: (id: string) => void;
  moveUp: (id: string) => void;
  moveDown: (id: string) => void;
  reorder: (orderedIds: string[]) => void;
  visibleSorted: () => ManagedService[];
  resetToSeed: () => void;
}

const SEED: ManagedService[] = SEED_SERVICES.map((s, i) => ({
  ...s,
  visible: true,
  order: i,
  createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
  gallery: [s.image], // initialize gallery with the main image
}));

export const useServices = create<ServicesState>()(
  persist(
    (set, get) => ({
      services: SEED,

      addService: (s) =>
        set((st) => ({
          services: [
            ...st.services,
            { ...s, id: `s-${Date.now()}`, order: st.services.length, createdAt: new Date().toISOString(), gallery: s.gallery || [s.image] },
          ],
        })),

      updateService: (id, patch) =>
        set((st) => ({
          services: st.services.map((s) =>
            s.id === id ? { ...s, ...patch } : s
          ),
        })),

      removeService: (id) =>
        set((st) => ({ services: st.services.filter((s) => s.id !== id) })),

      toggleVisible: (id) =>
        set((st) => ({
          services: st.services.map((s) =>
            s.id === id ? { ...s, visible: !s.visible } : s
          ),
        })),

      moveUp: (id) =>
        set((st) => {
          const sorted = [...st.services].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((s) => s.id === id);
          if (idx <= 0) return {};
          [sorted[idx - 1], sorted[idx]] = [sorted[idx], sorted[idx - 1]];
          return { services: sorted.map((s, i) => ({ ...s, order: i })) };
        }),

      moveDown: (id) =>
        set((st) => {
          const sorted = [...st.services].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((s) => s.id === id);
          if (idx < 0 || idx >= sorted.length - 1) return {};
          [sorted[idx + 1], sorted[idx]] = [sorted[idx], sorted[idx + 1]];
          return { services: sorted.map((s, i) => ({ ...s, order: i })) };
        }),

      reorder: (orderedIds) =>
        set((st) => {
          const map = new Map(st.services.map((s) => [s.id, s]));
          const next: ManagedService[] = [];
          orderedIds.forEach((id, i) => {
            const s = map.get(id);
            if (s) next.push({ ...s, order: i });
          });
          // Append any leftover items that weren't in the ordered list (defensive)
          st.services.forEach((s) => {
            if (!orderedIds.includes(s.id)) {
              next.push({ ...s, order: next.length });
            }
          });
          return { services: next };
        }),

      visibleSorted: () =>
        get()
          .services.filter((s) => s.visible)
          .sort((a, b) => a.order - b.order),

      resetToSeed: () => set({ services: SEED }),
    }),
    { name: "nisho-services" }
  )
);
