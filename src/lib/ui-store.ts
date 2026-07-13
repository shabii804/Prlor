import { create } from "zustand";

type View = "home" | "admin" | "customer";

interface UIState {
  // Loading
  isLoaded: boolean;
  setLoaded: (v: boolean) => void;

  // Cursor
  cursorVariant: "default" | "hover" | "drag";
  setCursorVariant: (v: "default" | "hover" | "drag") => void;

  // Booking modal
  bookingOpen: boolean;
  bookingServiceId?: string;
  bookingStaffId?: string;
  openBooking: (opts?: { serviceId?: string; staffId?: string }) => void;
  closeBooking: () => void;

  // Service detail modal
  detailServiceId?: string;
  openDetail: (serviceId: string) => void;
  closeDetail: () => void;

  // Customer auth modal (login/signup)
  authOpen: boolean;
  authMode: "login" | "signup";
  openAuth: (mode?: "login" | "signup") => void;
  closeAuth: () => void;

  // Admin auth modal (completely separate from customer)
  adminAuthOpen: boolean;
  openAdminAuth: () => void;
  closeAdminAuth: () => void;

  // Admin access denied
  adminDeniedOpen: boolean;
  showAdminDenied: () => void;
  closeAdminDenied: () => void;

  // Customer notification bell
  notifBellOpen: boolean;
  toggleNotifBell: () => void;
  closeNotifBell: () => void;

  // Consultation modal
  consultationOpen: boolean;
  openConsultation: () => void;
  closeConsultation: () => void;

  // Chatbot
  chatbotOpen: boolean;
  openChatbot: () => void;
  closeChatbot: () => void;

  // Search
  searchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;

  // Admin / Customer dashboard
  dashboardView: View;
  openAdmin: () => void;
  openCustomer: () => void;
  closeDashboard: () => void;

  // Mobile menu
  mobileMenuOpen: boolean;
  setMobileMenu: (v: boolean) => void;
}

export const useUI = create<UIState>((set) => ({
  isLoaded: false,
  setLoaded: (v) => set({ isLoaded: v }),

  cursorVariant: "default",
  setCursorVariant: (v) => set({ cursorVariant: v }),

  bookingOpen: false,
  bookingServiceId: undefined,
  bookingStaffId: undefined,
  openBooking: (opts) =>
    set({
      bookingOpen: true,
      bookingServiceId: opts?.serviceId,
      bookingStaffId: opts?.staffId,
    }),
  closeBooking: () => set({ bookingOpen: false }),

  detailServiceId: undefined,
  openDetail: (serviceId) => set({ detailServiceId: serviceId }),
  closeDetail: () => set({ detailServiceId: undefined }),

  authOpen: false,
  authMode: "login",
  openAuth: (mode = "login") => set({ authOpen: true, authMode: mode }),
  closeAuth: () => set({ authOpen: false }),

  adminAuthOpen: false,
  openAdminAuth: () => set({ adminAuthOpen: true }),
  closeAdminAuth: () => set({ adminAuthOpen: false }),

  adminDeniedOpen: false,
  showAdminDenied: () => set({ adminDeniedOpen: true }),
  closeAdminDenied: () => set({ adminDeniedOpen: false }),

  notifBellOpen: false,
  toggleNotifBell: () => set((s) => ({ notifBellOpen: !s.notifBellOpen })),
  closeNotifBell: () => set({ notifBellOpen: false }),

  consultationOpen: false,
  openConsultation: () => set({ consultationOpen: true }),
  closeConsultation: () => set({ consultationOpen: false }),

  chatbotOpen: false,
  openChatbot: () => set({ chatbotOpen: true }),
  closeChatbot: () => set({ chatbotOpen: false }),

  searchOpen: false,
  openSearch: () => set({ searchOpen: true }),
  closeSearch: () => set({ searchOpen: false }),

  dashboardView: "home",
  openAdmin: () => set({ dashboardView: "admin" }),
  openCustomer: () => set({ dashboardView: "customer" }),
  closeDashboard: () => set({ dashboardView: "home" }),

  mobileMenuOpen: false,
  setMobileMenu: (v) => set({ mobileMenuOpen: v }),
}));
