"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Check, Trash2, Calendar, Star, UserPlus, Mail, AlertCircle, ChevronRight } from "lucide-react";
import { useUI } from "@/lib/ui-store";
import { useAdminNotifications, type AdminNotification } from "@/lib/admin-notifications-store";

const TYPE_ICONS: Record<string, any> = {
  booking: Calendar,
  cancellation: AlertCircle,
  status_change: Check,
  review: Star,
  signup: UserPlus,
  contact: Mail,
  system: Bell,
};

const TYPE_COLORS: Record<string, string> = {
  booking: "#c9a961",
  cancellation: "#ef4444",
  status_change: "#3b82f6",
  review: "#f59e0b",
  signup: "#22c55e",
  contact: "#a855f7",
  system: "#6b7280",
};

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
}

export function AdminNotifBell() {
  const { notifBellOpen, toggleNotifBell, closeNotifBell, openAdmin } = useUI();
  const notifications = useAdminNotifications((s) => s.notifications);
  const markAsRead = useAdminNotifications((s) => s.markAsRead);
  const markAllAsRead = useAdminNotifications((s) => s.markAllAsRead);
  const removeNotification = useAdminNotifications((s) => s.removeNotification);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) closeNotifBell();
    };
    if (notifBellOpen) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [notifBellOpen, closeNotifBell]);

  const sorted = [...notifications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggleNotifBell}
        aria-label="Admin notifications"
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-white/75 hover:text-[var(--gold)] hover:bg-white/10 transition-all"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white animate-pulse">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {notifBellOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-12 w-80 sm:w-96 rounded-2xl bg-[#241521] border border-[var(--gold)]/25 shadow-deep overflow-hidden z-[70]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-gradient-to-r from-[var(--gold)]/10 to-transparent">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[var(--gold)]" />
                <span className="font-display text-sm font-bold text-cream">Admin Notifications</span>
                {unread > 0 && (
                  <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[9px] font-bold text-white">{unread} new</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unread > 0 && (
                  <button onClick={markAllAsRead} className="text-[10px] text-[var(--gold)] hover:underline flex items-center gap-1">
                    <Check className="h-3 w-3" /> Mark all
                  </button>
                )}
                <button
                  onClick={() => { closeNotifBell(); openAdmin(); }}
                  className="text-[10px] text-cream/50 hover:text-[var(--gold)] flex items-center gap-0.5"
                >
                  View all <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="max-h-96 overflow-y-auto">
              {sorted.length === 0 ? (
                <div className="text-center py-10">
                  <Bell className="h-8 w-8 mx-auto text-cream/20 mb-2" />
                  <p className="text-sm text-cream/40">No notifications yet</p>
                </div>
              ) : (
                sorted.slice(0, 15).map((n: AdminNotification) => {
                  const Icon = TYPE_ICONS[n.type] || Bell;
                  const color = TYPE_COLORS[n.type] || "#c9a961";
                  return (
                    <div
                      key={n.id}
                      className={`group relative flex items-start gap-3 px-4 py-3 border-b border-white/5 transition-colors hover:bg-white/5 ${!n.isRead ? "bg-[var(--gold)]/5" : ""}`}
                    >
                      <button
                        onClick={() => markAsRead(n.id)}
                        className="flex-1 flex items-start gap-3 text-left"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ background: color + "20" }}>
                          <Icon className="h-4 w-4" style={{ color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1">
                            <div className="text-sm font-semibold text-cream leading-snug">{n.title}</div>
                            {!n.isRead && <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0 mt-1.5" />}
                          </div>
                          <div className="text-xs text-cream/55 mt-0.5 leading-relaxed">{n.message}</div>
                          <div className="text-[10px] text-cream/35 mt-1">{timeAgo(n.createdAt)}</div>
                        </div>
                      </button>
                      <button
                        onClick={() => removeNotification(n.id)}
                        className="opacity-0 group-hover:opacity-100 flex h-6 w-6 items-center justify-center rounded-md bg-white/5 hover:bg-rose-500/20 text-cream/50 hover:text-rose-400 transition-all shrink-0 mt-1"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
