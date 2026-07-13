import { create } from "zustand";
import { persist } from "zustand/middleware";

// ============================================================================
// Admin Notifications Store — customer activities → admin feed
// ----------------------------------------------------------------------------
// These notifications appear in the ADMIN's bell icon (in navbar) and in the
// admin dashboard's Notifications tab.
//
// Auto-generated when:
//   - A customer books an appointment
//   - A customer cancels an appointment
//   - A booking status changes
//   - A customer submits a review
//   - A customer signs up
//   - A contact form is submitted
//
// Supabase equivalent: `admin_notifications` table.
// ============================================================================

export type AdminNotification = {
  id: string;
  type: "booking" | "cancellation" | "status_change" | "review" | "signup" | "contact" | "system";
  title: string;
  message: string;
  icon?: string;
  metadata?: Record<string, any>;
  isRead: boolean;
  createdAt: string;
};

const SEED: AdminNotification[] = [
  {
    id: "an-seed-1",
    type: "booking",
    title: "New booking received",
    message: "Aiman Ali booked Royal Bridal Makeup for tomorrow at 10:00 AM",
    icon: "📅",
    isRead: false,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: "an-seed-2",
    type: "review",
    title: "New 5-star review",
    message: "Sara Khan left a 5-star review on Keratin Hair Treatment",
    icon: "⭐",
    isRead: false,
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: "an-seed-3",
    type: "signup",
    title: "New customer registered",
    message: "Hira Tariq just created an account",
    icon: "👋",
    isRead: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

interface AdminNotificationsState {
  notifications: AdminNotification[];
  addNotification: (n: Omit<AdminNotification, "id" | "createdAt" | "isRead">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  unreadCount: () => number;
  allSorted: () => AdminNotification[];
}

export const useAdminNotifications = create<AdminNotificationsState>()(
  persist(
    (set, get) => ({
      notifications: SEED,
      addNotification: (n) =>
        set((st) => ({
          notifications: [
            { ...n, id: `an-${Date.now()}`, createdAt: new Date().toISOString(), isRead: false },
            ...st.notifications,
          ],
        })),
      markAsRead: (id) =>
        set((st) => ({
          notifications: st.notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
          ),
        })),
      markAllAsRead: () =>
        set((st) => ({
          notifications: st.notifications.map((n) => ({ ...n, isRead: true })),
        })),
      removeNotification: (id) =>
        set((st) => ({ notifications: st.notifications.filter((n) => n.id !== id) })),
      clearAll: () => set({ notifications: [] }),
      unreadCount: () => get().notifications.filter((n) => !n.isRead).length,
      allSorted: () =>
        [...get().notifications].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    }),
    { name: "nisho-admin-notifications" }
  )
);
