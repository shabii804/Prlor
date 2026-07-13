"use client";

import { useMemo } from "react";
import { Bell, Calendar, User, Trash2, CheckCircle2, Clock, XCircle } from "lucide-react";
import { useBookings } from "@/lib/bookings-store";

export function NotificationsAdmin() {
  const bookings = useBookings((s) => s.bookings);

  // Generate notifications from recent bookings
  const notifications = useMemo(() => {
    const sorted = [...bookings].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return sorted.slice(0, 20).map((b) => {
      const minutesAgo = Math.floor(
        (Date.now() - new Date(b.createdAt).getTime()) / 60000
      );
      const timeAgo =
        minutesAgo < 1 ? "just now" :
        minutesAgo < 60 ? `${minutesAgo}m ago` :
        minutesAgo < 1440 ? `${Math.floor(minutesAgo / 60)}h ago` :
        `${Math.floor(minutesAgo / 1440)}d ago`;

      let icon = Calendar;
      let color = "var(--gold)";
      let text = `New booking: ${b.serviceName} for ${b.name}`;

      if (b.status === "Completed") {
        icon = CheckCircle2;
        color = "#22c55e";
        text = `${b.name}'s appointment completed (${b.serviceName})`;
      } else if (b.status === "Cancelled") {
        icon = XCircle;
        color = "#ef4444";
        text = `Booking cancelled by ${b.name} (${b.serviceName})`;
      } else if (b.status === "Confirmed") {
        icon = CheckCircle2;
        color = "#3b82f6";
        text = `Booking confirmed: ${b.name} for ${b.serviceName}`;
      } else if (b.status === "Pending") {
        icon = Clock;
        color = "#f59e0b";
        text = `Pending booking from ${b.name} — awaiting confirmation`;
      }

      return {
        id: b.id,
        icon,
        color,
        text,
        timeAgo,
        customer: b.name,
        service: b.serviceName,
      };
    });
  }, [bookings]);

  const unreadCount = bookings.filter((b) => b.status === "Pending").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-cream flex items-center gap-2">
            Notifications
            {unreadCount > 0 && (
              <span className="rounded-full bg-rose-500 px-2 py-0.5 text-xs font-bold text-white">
                {unreadCount} new
              </span>
            )}
          </h2>
          <p className="text-sm text-cream/60">Live activity feed from your salon</p>
        </div>
      </div>

      <div className="rounded-2xl bg-[#241521] border border-white/10 overflow-hidden">
        {notifications.length === 0 ? (
          <div className="text-center py-12 text-cream/40">
            <Bell className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <div className="text-sm">No notifications yet</div>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {notifications.map((n) => {
              const Icon = n.icon;
              return (
                <div key={n.id} className="flex items-start gap-3 p-4 hover:bg-white/3 transition-colors">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full shrink-0" style={{ background: n.color + "20" }}>
                    <Icon className="h-4 w-4" style={{ color: n.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-cream/90">{n.text}</div>
                    <div className="text-[11px] text-cream/45 mt-0.5 flex items-center gap-2">
                      <User className="h-3 w-3" /> {n.customer}
                      <span>·</span>
                      <span>{n.timeAgo}</span>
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
