// ============================================================================
// Customers Store — Supabase-ready
// ----------------------------------------------------------------------------
// Local-first Zustand store persisted to localStorage. When migrating to
// Supabase, the manually-managed customers can live in a `customers` table
// while the derived customers (computed from bookings) can either be a
// Supabase View or computed on the fly. `allCustomers()` merges both.
// ============================================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useBookings, type Booking } from "./bookings-store";

export type ManagedCustomer = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  totalBookings: number;
  totalSpent: number;
  lastVisit?: string;
  createdAt: string;
};

interface CustomersState {
  customers: ManagedCustomer[];
  addCustomer: (c: Omit<ManagedCustomer, "id" | "createdAt">) => void;
  updateCustomer: (id: string, patch: Partial<ManagedCustomer>) => void;
  removeCustomer: (id: string) => void;
  allCustomers: () => ManagedCustomer[];
  resetToSeed: () => void;
}

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

// Build a derived ManagedCustomer from a group of bookings sharing a phone.
function deriveFromBookings(phone: string, group: Booking[]): ManagedCustomer {
  const sortedByCreated = [...group].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
  const latest = [...group].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )[0];

  const nonCancelled = group.filter((b) => b.status !== "Cancelled");
  const completed = group.filter((b) => b.status === "Completed");

  const lastVisit = completed.length
    ? completed
        .map((b) => new Date(b.date).getTime())
        .reduce((max, t) => (t > max ? t : max), 0)
    : undefined;

  const email =
    latest?.email || group.find((b) => b.email)?.email || undefined;

  return {
    id: `derived-${normalizePhone(phone)}`,
    name: latest?.name || group[0]?.name || "Unknown",
    phone,
    email,
    notes: undefined,
    totalBookings: nonCancelled.length,
    totalSpent: nonCancelled.reduce((sum, b) => sum + (b.servicePrice || 0), 0),
    lastVisit: lastVisit ? new Date(lastVisit).toISOString() : undefined,
    createdAt: sortedByCreated[0]?.createdAt || new Date().toISOString(),
  };
}

// Seed with one example manual customer (the salon owner's favorite regular).
const SEED: ManagedCustomer[] = [];

export const useCustomers = create<CustomersState>()(
  persist(
    (set, get) => ({
      customers: SEED,

      addCustomer: (c) =>
        set((st) => ({
          customers: [
            ...st.customers,
            { ...c, id: `cust-${Date.now()}`, createdAt: new Date().toISOString() },
          ],
        })),

      updateCustomer: (id, patch) =>
        set((st) => ({
          customers: st.customers.map((c) =>
            c.id === id ? { ...c, ...patch } : c
          ),
        })),

      removeCustomer: (id) =>
        set((st) => ({ customers: st.customers.filter((c) => c.id !== id) })),

      allCustomers: () => {
        const manual = get().customers;
        const bookings = useBookings.getState().bookings;

        // Group bookings by normalized phone
        const groups = new Map<string, Booking[]>();
        for (const b of bookings) {
          const key = normalizePhone(b.phone);
          if (!key) continue;
          const arr = groups.get(key) || [];
          arr.push(b);
          groups.set(key, arr);
        }

        // Manual customers take precedence (matched by normalized phone)
        const manualPhones = new Set(
          manual.map((c) => normalizePhone(c.phone))
        );

        const derived: ManagedCustomer[] = [];
        for (const [phone, group] of groups) {
          if (manualPhones.has(phone)) continue;
          // Use the original phone string from the most recent booking
          const originalPhone =
            [...group].sort(
              (a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            )[0]?.phone || phone;
          derived.push(deriveFromBookings(originalPhone, group));
        }

        return [...manual, ...derived];
      },

      resetToSeed: () => set({ customers: SEED }),
    }),
    { name: "nisho-customers" }
  )
);
