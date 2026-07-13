import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAdminNotifications } from "./admin-notifications-store";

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
  addBooking: (b: Omit<Booking, "id" | "createdAt" | "status" | "appointmentNumber">) => Booking;
  updateStatus: (id: string, status: Booking["status"]) => void;
  removeBooking: (id: string) => void;
  clearAll: () => void;
  userBookings: (userId: string, phone?: string) => Booking[];
}

function genAptNo(): string {
  return `NS-${Date.now().toString().slice(-6)}`;
}

// Seed with a few sample bookings so the admin panel isn't empty on first load
const SEED_BOOKINGS: Booking[] = [
  {
    id: "seed-1",
    appointmentNumber: "NS-100231",
    serviceId: "s1",
    serviceName: "Royal Bridal Makeup",
    servicePrice: 85000,
    staffId: "st1",
    staffName: "Nisho Khan",
    date: new Date(Date.now() + 86400000 * 2).toISOString(),
    time: "10:00 AM",
    name: "Aiman Ali",
    phone: "+92 300 1234567",
    email: "aiman@example.com",
    notes: "Bridal trial first",
    status: "Confirmed",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "seed-2",
    appointmentNumber: "NS-100232",
    serviceId: "s3",
    serviceName: "Hydra Glow Facial",
    servicePrice: 8500,
    staffId: "st3",
    staffName: "Sana Tariq",
    date: new Date(Date.now() + 86400000).toISOString(),
    time: "1:00 PM",
    name: "Sara Khan",
    phone: "+92 301 9876543",
    status: "Pending",
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: "seed-3",
    appointmentNumber: "NS-100233",
    serviceId: "s2",
    serviceName: "Keratin Hair Treatment",
    servicePrice: 25000,
    staffId: "st2",
    staffName: "Ayesha Malik",
    date: new Date().toISOString(),
    time: "11:30 AM",
    name: "Hira Tariq",
    phone: "+92 333 5555555",
    status: "Completed",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "seed-4",
    appointmentNumber: "NS-100234",
    serviceId: "s7",
    serviceName: "Party Glam Makeup",
    servicePrice: 15000,
    staffId: "st6",
    staffName: "Hira Aslam",
    date: new Date(Date.now() + 86400000 * 3).toISOString(),
    time: "4:00 PM",
    name: "Mahnoor Riaz",
    phone: "+92 321 7777777",
    status: "Pending",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
];

export const useBookings = create<BookingsState>()(
  persist(
    (set, get) => ({
      bookings: SEED_BOOKINGS,
      addBooking: (b) => {
        const booking: Booking = {
          ...b,
          id: `b-${Date.now()}`,
          appointmentNumber: genAptNo(),
          status: "Pending",
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ bookings: [booking, ...s.bookings] }));
        return booking;
      },
      updateStatus: (id, status) => {
        const booking = get().bookings.find((b) => b.id === id);
        set((s) => ({
          bookings: s.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
        }));
        // Auto-generate admin notification for cancellations
        if (status === "Cancelled" && booking) {
          useAdminNotifications.getState().addNotification({
            type: "cancellation",
            title: "Booking cancelled",
            message: `${booking.name}'s appointment for ${booking.serviceName} (${booking.appointmentNumber}) was cancelled`,
            icon: "❌",
            metadata: { appointmentNumber: booking.appointmentNumber },
          });
        }
      },
      removeBooking: (id) =>
        set((s) => ({ bookings: s.bookings.filter((b) => b.id !== id) })),
      clearAll: () => set({ bookings: [] }),
      userBookings: (userId, phone) =>
        get().bookings.filter(
          (b) => b.userId === userId || (phone && b.phone.replace(/\s/g, "") === phone.replace(/\s/g, ""))
        ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    }),
    {
      name: "nisho-bookings",
      // Only persist if there are real bookings (not just seed)
      partialize: (s) => ({ bookings: s.bookings }),
    }
  )
);
