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
  (set, get) => {
    // Local-first store that can sync with Supabase via API routes.
    return {
      settings: SEED,

      updateSettings: (patch) => {
        // optimistic update
        set((st) => ({ settings: { ...st.settings, ...patch } }));

        // persist to server asynchronously
        (async () => {
          try {
            await fetch("/api/settings", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(patch),
            });
          } catch (e) {
            // on error, reload from server (best-effort)
            try {
              const res = await fetch("/api/settings");
              if (res.ok) {
                const data = await res.json();
                set({ settings: data.settings || SEED });
              }
            } catch {}
          }
        })();
      },

      reset: () => set({ settings: SEED }),

      // helper: load settings from server
      // usage: useSettings.getState().loadFromServer()
      loadFromServer: async () => {
        try {
          const res = await fetch("/api/settings");
          if (!res.ok) return;
          const data = await res.json();
          if (data?.settings) set({ settings: data.settings });
        } catch (e) {
          // ignore
        }
      },
    } as unknown as SettingsState & { loadFromServer?: () => Promise<void> };
  }
);
