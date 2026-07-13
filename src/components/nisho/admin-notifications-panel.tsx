"use client";

import { useState } from "react";
import { Bell, Check, Trash2, Calendar, Star, UserPlus, Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAdminNotifications, type AdminNotification } from "@/lib/admin-notifications-store";

const TYPE_ICONS: Record<string, any> = {
  booking: Calendar,
  cancellation: AlertCircle,
  status_change: CheckCircle2,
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

export function AdminNotificationsPanel() {
  const notifications = useAdminNotifications((s) => s.notifications);
  const markAsRead = useAdminNotifications((s) => s.markAsRead);
  const markAllAsRead = useAdminNotifications((s) => s.markAllAsRead);
  const removeNotification = useAdminNotifications((s) => s.removeNotification);
  const clearAll = useAdminNotifications((s) => s.clearAll);
  const [filter, setFilter] = useState<"All" | "Unread">("All");

  const sorted = [...notifications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const filtered = filter === "Unread" ? sorted.filter((n) => !n.isRead) : sorted;
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-cream flex items-center gap-2">
            Notifications
            {unread > 0 && (
              <span className="rounded-full bg-rose-500 px-2 py-0.5 text-xs font-bold text-white">{unread} new</span>
            )}
          </h2>
          <p className="text-sm text-cream/60">{notifications.length} total · live feed of customer activity</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 rounded-full bg-white/5 border border-white/10 p-1">
            {(["All", "Unread"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${filter === f ? "bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white" : "text-cream/60 hover:text-cream"}`}
              >
                {f}
                {f === "Unread" && unread > 0 && ` (${unread})`}
              </button>
            ))}
          </div>
          {unread > 0 && (
            <button onClick={markAllAsRead} className="flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-3 py-1.5 text-xs text-cream/70 hover:bg-white/10">
              <Check className="h-3 w-3" /> Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={() => { if (confirm("Clear ALL notifications? This cannot be undone.")) clearAll(); }}
              className="flex items-center gap-1 rounded-full bg-rose-500/15 border border-rose-500/30 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/25"
            >
              <Trash2 className="h-3 w-3" /> Clear all
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="rounded-2xl bg-[#241521] border border-white/10 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="h-10 w-10 mx-auto text-cream/20 mb-2" />
            <p className="text-sm text-cream/40">{filter === "Unread" ? "No unread notifications" : "No notifications yet"}</p>
            <p className="text-xs text-cream/30 mt-1">Customer bookings, reviews, and signups will appear here</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filtered.map((n: AdminNotification) => {
              const Icon = TYPE_ICONS[n.type] || Bell;
              const color = TYPE_COLORS[n.type] || "#c9a961";
              return (
                <div
                  key={n.id}
                  className={`group flex items-start gap-3 p-4 hover:bg-white/3 transition-colors ${!n.isRead ? "bg-[var(--gold)]/5" : ""}`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ background: color + "20" }}>
                    <Icon className="h-4 w-4" style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-semibold text-cream leading-snug">{n.title}</div>
                      <div className="flex items-center gap-1 shrink-0">
                        {!n.isRead && <span className="h-2 w-2 rounded-full bg-rose-500" />}
                        <button
                          onClick={() => removeNotification(n.id)}
                          className="opacity-0 group-hover:opacity-100 flex h-6 w-6 items-center justify-center rounded-md hover:bg-rose-500/20 text-cream/40 hover:text-rose-400 transition-all"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="text-xs text-cream/60 mt-0.5 leading-relaxed">{n.message}</div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider" style={{ background: color + "15", color }}>
                        {n.type.replace(/_/g, " ")}
                      </span>
                      <span className="text-[10px] text-cream/35">{timeAgo(n.createdAt)}</span>
                      {!n.isRead && (
                        <button onClick={() => markAsRead(n.id)} className="text-[10px] text-[var(--gold)] hover:underline ml-auto">
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
