import { create } from "zustand";
import { persist } from "zustand/middleware";

// ============================================================================
// Customer Notifications Store — announcements from admin to all customers
// ----------------------------------------------------------------------------
// These notifications appear in the customer's bell icon dropdown.
// Two types:
//   1. Manual announcements (admin creates promotions, deals, etc.)
//   2. Auto-generated (when admin adds a new package/service/before-after)
//
// Supabase equivalent: `customer_notifications` table.
// ============================================================================

export type CustomerNotification = {
  id: string;
  type: "announcement" | "new_package" | "new_service" | "new_deal" | "new_transformation" | "general";
  title: string;
  message: string;
  icon?: string; // emoji
  linkUrl?: string; // e.g. "#packages" to scroll to packages
  createdAt: string;
  // Per-user read tracking (stored as array of user IDs who've read it)
  readBy: string[];
};

const SEED: CustomerNotification[] = [
  {
    id: "cn-seed-1",
    type: "announcement",
    title: "🎉 Grand Sale — 25% Off All Bridal Packages!",
    message: "Book your bridal package this month and get 25% off. Limited slots available.",
    icon: "🎉",
    linkUrl: "#packages",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    readBy: [],
  },
  {
    id: "cn-seed-2",
    type: "new_deal",
    title: "✨ New Deal: Student Glow Up — Rs 12,500",
    message: "Affordable glam package for students. Express facial + soft makeup + hair styling + manicure.",
    icon: "✨",
    linkUrl: "#packages",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    readBy: [],
  },
];

interface CustomerNotificationsState {
  notifications: CustomerNotification[];
  addNotification: (n: Omit<CustomerNotification, "id" | "createdAt" | "readBy">) => void;
  removeNotification: (id: string) => void;
  markAsRead: (id: string, userId: string) => void;
  markAllAsRead: (userId: string) => void;
  /** Unread count for a specific user */
  unreadCount: (userId: string) => number;
  /** All notifications sorted by newest first */
  allSorted: () => CustomerNotification[];
}

export const useCustomerNotifications = create<CustomerNotificationsState>()(
  persist(
    (set, get) => ({
      notifications: SEED,
      addNotification: (n) =>
        set((st) => ({
          notifications: [
            { ...n, id: `cn-${Date.now()}`, createdAt: new Date().toISOString(), readBy: [] },
            ...st.notifications,
          ],
        })),
      removeNotification: (id) =>
        set((st) => ({ notifications: st.notifications.filter((n) => n.id !== id) })),
      markAsRead: (id, userId) =>
        set((st) => ({
          notifications: st.notifications.map((n) =>
            n.id === id && !n.readBy.includes(userId)
              ? { ...n, readBy: [...n.readBy, userId] }
              : n
          ),
        })),
      markAllAsRead: (userId) =>
        set((st) => ({
          notifications: st.notifications.map((n) =>
            n.readBy.includes(userId) ? n : { ...n, readBy: [...n.readBy, userId] }
          ),
        })),
      unreadCount: (userId) =>
        get().notifications.filter((n) => !n.readBy.includes(userId)).length,
      allSorted: () =>
        [...get().notifications].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    }),
    { name: "nisho-customer-notifications" }
  )
);
