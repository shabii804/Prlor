// ============================================================================
// Settings Store — Supabase-ready
// ----------------------------------------------------------------------------
// Local-first Zustand store persisted to localStorage. When migrating to
// Supabase, replace the in-memory `updateSettings`/`reset` actions with
// fetch calls to a single-row `salon_settings` table.
// ============================================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { salonInfo } from "./salon-data";

export type SalonSettings = {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: { day: string; time: string }[];
  social: {
    instagram: string;
    tiktok: string;
    facebook: string;
    youtube: string;
  };
  mapUrl: string;
};

interface SettingsState {
  settings: SalonSettings;
  updateSettings: (patch: Partial<SalonSettings>) => void;
  reset: () => void;
}

const SEED: SalonSettings = {
  name: salonInfo.name,
  tagline: salonInfo.tagline,
  address: salonInfo.address,
  phone: salonInfo.phone,
  whatsapp: salonInfo.whatsapp,
  email: salonInfo.email,
  hours: salonInfo.hours,
  social: {
    instagram: salonInfo.social.instagram,
    tiktok: salonInfo.social.tiktok,
    facebook: salonInfo.social.facebook,
    youtube: "",
  },
  mapUrl: salonInfo.mapUrl,
};

export const useSettings = create<SettingsState>()(
  persist(
    (set, get) => {
      void get;
      return {
        settings: SEED,

        updateSettings: (patch) =>
          set((st) => ({ settings: { ...st.settings, ...patch } })),

        reset: () => set({ settings: SEED }),
      };
    },
    { name: "nisho-settings" }
  )
);
