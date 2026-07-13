"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, LayoutDashboard, Calendar, Users, Image as ImageIcon, Tag, Settings,
  Bell, Star, BarChart3, DollarSign, XCircle, Sparkles, Scissors, Clock,
} from "lucide-react";
import { useUI } from "@/lib/ui-store";
import { useAuth } from "@/lib/auth-store";
import { useBookings } from "@/lib/bookings-store";
import { useAdminNotifications } from "@/lib/admin-notifications-store";
import { ServicesAdmin } from "./admin-services";
import { PackagesAdmin } from "./admin-packages";
import { StaffAdmin } from "./admin-staff";
import { GalleryAdmin } from "./admin-gallery";
import { BeforeAfterAdmin } from "./admin-before-after";
import { AppointmentsAdmin } from "./admin-appointments";
import { CustomersAdmin } from "./admin-customers";
import { AnalyticsAdmin } from "./admin-analytics";
import { ReviewsAdmin } from "./admin-reviews";
import { AdminAnnouncements } from "./admin-announcements";
import { LogoCustomizer } from "./admin-logo-customizer";
import { AdminNotificationsPanel } from "./admin-notifications-panel";
import { SettingsAdmin } from "./admin-settings";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "appointments", label: "Appointments", icon: Calendar },
  { id: "customers", label: "Customers", icon: Users },
  { id: "services", label: "Services", icon: Scissors },
  { id: "packages", label: "Packages", icon: Tag },
  { id: "staff", label: "Staff", icon: Users },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "transformations", label: "Before/After", icon: Sparkles },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "announcements", label: "Announcements", icon: Bell },
  { id: "logo", label: "Logo Style", icon: Tag },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "settings", label: "Settings", icon: Settings },
];

export function AdminDashboard() {
  const { dashboardView, closeDashboard } = useUI();
  const currentUser = useAuth((s) => s.currentUser);
  const [tab, setTab] = useState("overview");
  const open = dashboardView === "admin";
  const canAccess = open && currentUser?.isAdmin === true;

  const bookings = useBookings((s) => s.bookings);
  const loadBookings = useBookings((s) => s.loadBookings);
  const unreadNotifications = useAdminNotifications((s) => s.unreadCount());

  useEffect(() => {
    if (canAccess) {
      void loadBookings();
    }
  }, [canAccess, loadBookings]);

  const today = new Date().toDateString();
  const todayCount = bookings.filter((b) => new Date(b.date).toDateString() === today).length;
  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const completedCount = bookings.filter((b) => b.status === "Completed").length;
  const totalRevenue = bookings.filter((b) => b.status !== "Cancelled").reduce((s, b) => s + (b.servicePrice || 0), 0);

  return (
    <AnimatePresence>
      {canAccess && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] bg-[#0a0a0a]"
        >
          <div className="h-full flex flex-col">
            {/* Top bar */}
            <header className="flex items-center justify-between gap-3 px-4 md:px-6 py-3 border-b border-white/10 bg-[#0f0f0f]">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)]">
                  <LayoutDashboard className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h1 className="font-display text-base font-bold text-cream">Admin Dashboard</h1>
                  <p className="text-[10px] text-cream/50">{currentUser?.name} · {currentUser?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { useAuth.getState().logout(); closeDashboard(); }}
                  className="flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-3 py-1.5 text-xs text-cream/70 hover:text-rose-400 hover:border-rose-500/30 transition-all"
                >
                  <XCircle className="h-3.5 w-3.5" /> Logout
                </button>
                <button onClick={closeDashboard} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-cream/70 hover:bg-white/10">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
              {/* Sidebar */}
              <aside className="w-16 md:w-56 border-r border-white/10 bg-[#0f0f0f] overflow-y-auto no-scrollbar shrink-0">
                <nav className="p-2 md:p-3 space-y-0.5">
                  {TABS.map((t) => {
                    const Icon = t.icon;
                    const active = tab === t.id;
                    const badgeCount = t.id === "appointments" ? pendingCount : t.id === "notifications" ? unreadNotifications : 0;
                    return (
                      <button
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        className={`flex items-center justify-between gap-3 rounded-xl px-2 md:px-3 py-2.5 text-xs md:text-sm font-medium transition-all w-full ${active ? "bg-gradient-to-r from-[var(--gold)]/20 to-[var(--gold-dark)]/15 text-[var(--gold)] border border-[var(--gold)]/30" : "text-cream/70 hover:bg-white/5 hover:text-cream"}`}
                      >
                        <div className="flex items-center gap-3 w-full">
                          <Icon className="h-4 w-4 shrink-0 mx-auto md:mx-0" />
                          <span className="hidden md:inline">{t.label}</span>
                        </div>
                        {badgeCount > 0 ? (
                          <span className="hidden md:inline-flex items-center justify-center rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-semibold text-white min-w-[22px]">
                            {badgeCount > 9 ? "9+" : badgeCount}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </nav>
              </aside>

              {/* Main */}
              <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#0a0a0a]">
                <AnimatePresence mode="wait">
                  <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                    {/* OVERVIEW */}
                    {tab === "overview" && (
                      <div className="space-y-5">
                        <div>
                          <h2 className="font-display text-2xl font-bold text-cream">Welcome back, {currentUser?.name?.split(" ")[0] || "Admin"}! 👋</h2>
                          <p className="text-sm text-cream/60">Here&apos;s what&apos;s happening at your salon today.</p>
                        </div>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                          {[
                            { label: "Total Bookings", value: bookings.length, icon: Calendar, color: "var(--gold)" },
                            { label: "Today", value: todayCount, icon: Calendar, color: "#3b82f6" },
                            { label: "Pending", value: pendingCount, icon: Clock, color: "#f59e0b" },
                            { label: "Revenue", value: `Rs ${(totalRevenue / 1000).toFixed(0)}K`, icon: DollarSign, color: "#22c55e" },
                          ].map((s) => {
                            const Icon = s.icon;
                            return (
                              <div key={s.label} className="rounded-2xl bg-[#0f0f0f] border border-white/10 p-4">
                                <div className="flex items-center justify-between mb-3">
                                  <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: s.color + "20" }}>
                                    <Icon className="h-4 w-4" style={{ color: s.color }} />
                                  </div>
                                </div>
                                <div className="font-display text-2xl font-bold text-cream">{s.value}</div>
                                <div className="text-[11px] text-cream/60 mt-1">{s.label}</div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="rounded-2xl bg-[#0f0f0f] border border-white/10 p-5">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-display text-base font-bold text-cream">Recent Bookings</h3>
                            <button onClick={() => setTab("appointments")} className="text-xs text-[var(--gold)] hover:underline">View all</button>
                          </div>
                          <div className="space-y-2">
                            {bookings.length === 0 ? (
                              <div className="text-center text-cream/40 text-sm py-6">No bookings yet</div>
                            ) : (
                              bookings.slice(0, 5).map((b) => (
                                <div key={b.id} className="flex items-center gap-3 rounded-xl bg-white/3 p-3">
                                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--gold)]/15 text-xs font-bold text-[var(--gold)]">
                                    {b.time?.split(" ")[0] || "—"}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-sm font-medium text-cream truncate">{b.name}</div>
                                    <div className="text-[11px] text-cream/50 truncate">{b.serviceName} · {b.staffName || "Auto"}</div>
                                  </div>
                                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${b.status === "Completed" ? "bg-green-500/15 text-green-400 border-green-500/30" : b.status === "Confirmed" ? "bg-blue-500/15 text-blue-400 border-blue-500/30" : b.status === "Cancelled" ? "bg-gray-500/15 text-gray-400 border-gray-500/30" : "bg-rose-500/15 text-rose-400 border-rose-500/30"}`}>
                                    {b.status}
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ALL MODULES */}
                    {tab === "appointments" && <AppointmentsAdmin />}
                    {tab === "customers" && <CustomersAdmin />}
                    {tab === "services" && <ServicesAdmin />}
                    {tab === "packages" && <PackagesAdmin />}
                    {tab === "staff" && <StaffAdmin />}
                    {tab === "gallery" && <GalleryAdmin />}
                    {tab === "transformations" && <BeforeAfterAdmin />}
                    {tab === "reviews" && <ReviewsAdmin />}
                    {tab === "announcements" && <AdminAnnouncements />}
                    {tab === "logo" && <LogoCustomizer />}
                    {tab === "analytics" && <AnalyticsAdmin />}
                    {tab === "notifications" && <AdminNotificationsPanel />}

                    {/* SETTINGS — full salon settings management */}
                    {tab === "settings" && <SettingsAdmin />}
                  </motion.div>
                </AnimatePresence>
              </main>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

