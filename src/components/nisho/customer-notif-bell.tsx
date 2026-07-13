"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Check, Sparkles, Tag, Crown, Calendar, ChevronRight } from "lucide-react";
import { useUI } from "@/lib/ui-store";
import { useAuth } from "@/lib/auth-store";
import { useCustomerNotifications } from "@/lib/customer-notifications-store";

const TYPE_ICONS: Record<string, any> = {
  announcement: Sparkles,
  new_package: Tag,
  new_service: Crown,
  new_deal: Tag,
  new_transformation: Sparkles,
  general: Bell,
};

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
}

export function CustomerNotifBell() {
  const { notifBellOpen, toggleNotifBell, closeNotifBell } = useUI();
  const currentUser = useAuth((s) => s.currentUser);
  const notifications = useCustomerNotifications((s) => s.notifications);
  const markAsRead = useCustomerNotifications((s) => s.markAsRead);
  const markAllAsRead = useCustomerNotifications((s) => s.markAllAsRead);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) closeNotifBell();
    };
    if (notifBellOpen) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [notifBellOpen, closeNotifBell]);

  if (!currentUser) return null;

  const userId = currentUser.id;
  const sorted = [...notifications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const unread = notifications.filter((n) => !n.readBy.includes(userId)).length;

  const handleNotifClick = (id: string, linkUrl?: string) => {
    markAsRead(id, userId);
    if (linkUrl) {
      const el = document.querySelector(linkUrl);
      if (el) {
        closeNotifBell();
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggleNotifBell}
        aria-label="Notifications"
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-white/75 hover:text-[var(--gold)] hover:bg-white/10 transition-all"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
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
                <span className="font-display text-sm font-bold text-cream">Notifications</span>
                {unread > 0 && (
                  <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[9px] font-bold text-white">{unread} new</span>
                )}
              </div>
              {unread > 0 && (
                <button
                  onClick={() => markAllAsRead(userId)}
                  className="text-[10px] text-[var(--gold)] hover:underline flex items-center gap-1"
                >
                  <Check className="h-3 w-3" /> Mark all read
                </button>
              )}
            </div>

            {/* List */}
            <div className="max-h-96 overflow-y-auto">
              {sorted.length === 0 ? (
                <div className="text-center py-10">
                  <Bell className="h-8 w-8 mx-auto text-cream/20 mb-2" />
                  <p className="text-sm text-cream/40">No notifications yet</p>
                </div>
              ) : (
                sorted.map((n) => {
                  const Icon = TYPE_ICONS[n.type] || Bell;
                  const isUnread = !n.readBy.includes(userId);
                  return (
                    <button
                      key={n.id}
                      onClick={() => handleNotifClick(n.id, n.linkUrl)}
                      className={`w-full flex items-start gap-3 px-4 py-3 text-left border-b border-white/5 transition-colors hover:bg-white/5 ${
                        isUnread ? "bg-[var(--gold)]/5" : ""
                      }`}
                    >
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${isUnread ? "bg-[var(--gold)]/20" : "bg-white/5"}`}>
                        <Icon className={`h-4 w-4 ${isUnread ? "text-[var(--gold)]" : "text-cream/50"}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <div className="text-sm font-semibold text-cream leading-snug">{n.title}</div>
                          {isUnread && <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0 mt-1.5" />}
                        </div>
                        <div className="text-xs text-cream/55 mt-0.5 leading-relaxed">{n.message}</div>
                        <div className="text-[10px] text-cream/35 mt-1">{timeAgo(n.createdAt)}</div>
                      </div>
                      {n.linkUrl && <ChevronRight className="h-3.5 w-3.5 text-cream/30 shrink-0 mt-2" />}
                    </button>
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
