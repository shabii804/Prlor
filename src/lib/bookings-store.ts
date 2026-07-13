import { create } from "zustand";

export type Booking = {
  id: string;
  appointmentNumber: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  staffId?: string;
  staffName?: string;
  date: string;   // ISO date
  time: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
  createdAt: string;
};

interface BookingsState {
  bookings: Booking[];
  loadBookings: () => Promise<void>;
  addBooking: (b: Omit<Booking, "id" | "createdAt" | "status" | "appointmentNumber">) => Promise<Booking | null>;
  updateStatus: (id: string, status: Booking["status"]) => Promise<void>;
  removeBooking: (id: string) => Promise<void>;
  clearAll: () => void;
  userBookings: (userId: string, phone?: string) => Booking[];
}

function normalizeBooking(row: any): Booking {
  return {
    id: row.id,
    appointmentNumber: row.appointment_number,
    serviceId: row.service_id,
    serviceName: row.service_name,
    servicePrice: row.service_price,
    staffId: row.staff_id || undefined,
    staffName: row.staff_name || undefined,
    date: new Date(row.booking_date).toISOString(),
    time: row.booking_time,
    name: row.customer_name,
    phone: row.customer_phone,
    email: row.customer_email || undefined,
    notes: row.notes || undefined,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

const API_PATH = "/api/booking";

export const useBookings = create<BookingsState>()((set, get) => ({
  bookings: [],

  loadBookings: async () => {
    try {
      const response = await fetch(API_PATH, { cache: "no-store" });
      const json = await response.json();
      if (json.ok && Array.isArray(json.bookings)) {
        set({ bookings: json.bookings.map(normalizeBooking) });
      }
    } catch (error) {
      console.error("[Bookings] loadBookings failed", error);
    }
  },

  addBooking: async (b) => {
    try {
      const response = await fetch(API_PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(b),
      });
      const json = await response.json();
      if (json.ok && json.booking) {
        const booking = normalizeBooking(json.booking);
        set((s) => ({ bookings: [booking, ...s.bookings] }));
        return booking;
      }
      console.error("[Bookings] addBooking failed", json.error);
      return null;
    } catch (error) {
      console.error("[Bookings] addBooking failed", error);
      return null;
    }
  },

  updateStatus: async (id, status) => {
    try {
      const response = await fetch(API_PATH, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const json = await response.json();
      if (json.ok && json.booking) {
        const booking = normalizeBooking(json.booking);
        set((s) => ({ bookings: s.bookings.map((b) => (b.id === booking.id ? booking : b)) }));
        return;
      }
      console.error("[Bookings] updateStatus failed", json.error);
    } catch (error) {
      console.error("[Bookings] updateStatus failed", error);
    }
  },

  removeBooking: async (id) => {
    try {
      const url = new URL(API_PATH, window.location.origin);
      url.searchParams.set("id", id);
      const response = await fetch(url.toString(), { method: "DELETE" });
      const json = await response.json();
      if (json.ok) {
        set((s) => ({ bookings: s.bookings.filter((b) => b.id !== id) }));
        return;
      }
      console.error("[Bookings] removeBooking failed", json.error);
    } catch (error) {
      console.error("[Bookings] removeBooking failed", error);
    }
  },

  clearAll: () => set({ bookings: [] }),

  userBookings: (_userId, phone) =>
    get()
      .bookings.filter((b) =>
        phone ? b.phone.replace(/\s/g, "") === phone.replace(/\s/g, "") : true
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
}));
