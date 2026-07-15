"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Trash2, X, Calendar, Clock, User, Phone, Mail, MessageSquare,
  CheckCircle2, XCircle, ChevronRight, CalendarDays,
} from "lucide-react";
import { useBookings, type Booking } from "@/lib/bookings-store";

type FilterTab = "All" | "Today" | "Pending" | "Confirmed" | "Completed" | "Cancelled";
type Status = Booking["status"];

const STATUS_OPTIONS: Status[] = ["Pending", "Confirmed", "Completed", "Cancelled"];

const STATUS_STYLES: Record<Status, string> = {
  Pending: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  Confirmed: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  Completed: "bg-green-500/15 text-green-300 border-green-500/30",
  Cancelled: "bg-gray-500/15 text-gray-400 border-gray-500/30",
};

function fmtDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", {
      weekday: "short", month: "short", day: "numeric", year: "numeric",
    });
  } catch {
    return iso;
  }
}

function fmtPrice(p?: number | null): string {
  if (p === null || p === undefined || Number.isNaN(p)) return "—";
  try {
    return `Rs ${p.toLocaleString()}`;
  } catch {
    return `Rs ${Number(p).toLocaleString()}`;
  }
}

export function AppointmentsAdmin() {
  const bookings = useBookings((s) => s.bookings);
  const updateStatus = useBookings((s) => s.updateStatus);
  const removeBooking = useBookings((s) => s.removeBooking);

  const [filter, setFilter] = useState<FilterTab>("All");
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<Booking | null>(null);

  const todayStr = new Date().toDateString();

  const counts = useMemo(() => {
    const c = { All: bookings.length, Today: 0, Pending: 0, Confirmed: 0, Completed: 0, Cancelled: 0 };
    bookings.forEach((b) => {
      if (new Date(b.date).toDateString() === todayStr) c.Today++;
      if (b.status === "Pending") c.Pending++;
      if (b.status === "Confirmed") c.Confirmed++;
      if (b.status === "Completed") c.Completed++;
      if (b.status === "Cancelled") c.Cancelled++;
    });
    return c;
  }, [bookings, todayStr]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings
      .filter((b) => {
        if (filter === "All") return true;
        if (filter === "Today") return new Date(b.date).toDateString() === todayStr;
        return b.status === filter;
      })
      .filter((b) => {
        if (!q) return true;
        return (
          b.name.toLowerCase().includes(q) ||
          b.phone.toLowerCase().includes(q) ||
          b.appointmentNumber.toLowerCase().includes(q) ||
          b.serviceName.toLowerCase().includes(q) ||
          (b.email || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [bookings, filter, query, todayStr]);

  const TABS: { id: FilterTab; label: string }[] = [
    { id: "All", label: "All" },
    { id: "Today", label: "Today" },
    { id: "Pending", label: "Pending" },
    { id: "Confirmed", label: "Confirmed" },
    { id: "Completed", label: "Completed" },
    { id: "Cancelled", label: "Cancelled" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold text-cream">Appointments</h2>
        <p className="text-xs text-cream/60">{bookings.length} total bookings · manage statuses & details</p>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id)}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === t.id
                ? "border-[var(--gold)]/40 bg-[var(--gold)]/15 text-[var(--gold)]"
                : "border-white/10 bg-white/5 text-cream/60 hover:bg-white/10"
            }`}
          >
            {t.label}
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${
              filter === t.id ? "bg-[var(--gold)]/20 text-[var(--gold)]" : "bg-white/5 text-cream/50"
            }`}>
              {counts[t.id]}
            </span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/40" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, phone, apt #, service, or email"
          className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-cream placeholder:text-cream/40 outline-none focus:border-[var(--gold)]/50 transition-colors"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#241521]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] uppercase tracking-wider text-cream/50">
                <th className="px-4 py-3 font-semibold">Apt #</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Service</th>
                <th className="px-4 py-3 font-semibold">Schedule</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-cream/40">
                    No bookings match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setDetail(b)}
                        className="font-mono text-xs font-semibold text-[var(--gold)] hover:underline"
                      >
                        {b.appointmentNumber}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs font-semibold text-cream">{b.name}</div>
                      <div className="text-[11px] text-cream/50">{b.phone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs text-cream/90">{b.serviceName}</div>
                      {b.staffName ? (
                        <div className="text-[11px] text-cream/50">w/ {b.staffName}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs text-cream/90">{fmtDate(b.date)}</div>
                      <div className="text-[11px] text-cream/50">{b.time}</div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-cream">{fmtPrice(b.servicePrice)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={b.status}
                        onChange={(e) => updateStatus(b.id, e.target.value as Status)}
                        className={`rounded-full border px-2 py-1 text-[11px] font-medium outline-none cursor-pointer ${STATUS_STYLES[b.status]}`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s} className="bg-[#241521] text-cream">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setDetail(b)}
                          aria-label="View details"
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-cream/70 hover:bg-[var(--gold)]/15 hover:text-[var(--gold)]"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete booking ${b.appointmentNumber}?`)) removeBooking(b.id);
                          }}
                          aria-label="Delete booking"
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-cream/70 hover:bg-rose-500/15 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail modal */}
      <AnimatePresence>
        {detail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-3 md:p-6"
            onClick={() => setDetail(null)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#241521]"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#241521] px-5 py-3.5">
                <div>
                  <h3 className="font-display text-base font-bold text-cream">Booking Details</h3>
                  <p className="font-mono text-[11px] text-[var(--gold)]">{detail.appointmentNumber}</p>
                </div>
                <button
                  onClick={() => setDetail(null)}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-cream/70 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                <div className="flex items-center gap-2">
                  <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[detail.status]}`}>
                    {detail.status}
                  </span>
                  <span className="text-xs text-cream/50">
                    Booked on {fmtDate(detail.createdAt)}
                  </span>
                </div>

                <DetailRow icon={<User className="h-4 w-4" />} label="Customer">
                  <div className="text-sm font-medium text-cream">{detail.name}</div>
                </DetailRow>

                <div className="grid grid-cols-2 gap-3">
                  <DetailRow icon={<Phone className="h-4 w-4" />} label="Phone">
                    <a href={`tel:${detail.phone}`} className="text-sm text-cream hover:text-[var(--gold)]">
                      {detail.phone}
                    </a>
                  </DetailRow>
                  <DetailRow icon={<Mail className="h-4 w-4" />} label="Email">
                    <span className="text-sm text-cream">{detail.email || "—"}</span>
                  </DetailRow>
                </div>

                <DetailRow icon={<Calendar className="h-4 w-4" />} label="Service">
                  <div className="text-sm text-cream">{detail.serviceName}</div>
                  {detail.staffName ? (
                    <div className="text-xs text-cream/60">with {detail.staffName}</div>
                  ) : null}
                  <div className="mt-1 text-xs font-medium text-[var(--gold)]">{fmtPrice(detail.servicePrice)}</div>
                </DetailRow>

                <div className="grid grid-cols-2 gap-3">
                  <DetailRow icon={<CalendarDays className="h-4 w-4" />} label="Date">
                    <span className="text-sm text-cream">{fmtDate(detail.date)}</span>
                  </DetailRow>
                  <DetailRow icon={<Clock className="h-4 w-4" />} label="Time">
                    <span className="text-sm text-cream">{detail.time}</span>
                  </DetailRow>
                </div>

                {detail.notes ? (
                  <DetailRow icon={<MessageSquare className="h-4 w-4" />} label="Notes">
                    <p className="text-sm text-cream/80">{detail.notes}</p>
                  </DetailRow>
                ) : null}
              </div>

              <div className="sticky bottom-0 flex items-center justify-between gap-2 border-t border-white/10 bg-[#241521] px-5 py-3">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => updateStatus(detail.id, "Confirmed")}
                    disabled={detail.status === "Confirmed"}
                    className="flex items-center gap-1.5 rounded-full bg-blue-500/15 px-3 py-1.5 text-xs font-medium text-blue-300 hover:bg-blue-500/25 disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Confirm
                  </button>
                  <button
                    onClick={() => updateStatus(detail.id, "Completed")}
                    disabled={detail.status === "Completed"}
                    className="flex items-center gap-1.5 rounded-full bg-green-500/15 px-3 py-1.5 text-xs font-medium text-green-300 hover:bg-green-500/25 disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                  </button>
                  <button
                    onClick={() => updateStatus(detail.id, "Cancelled")}
                    disabled={detail.status === "Cancelled"}
                    className="flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/25 disabled:opacity-40"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Cancel
                  </button>
                </div>
                <button
                  onClick={() => {
                    if (confirm(`Delete booking ${detail.appointmentNumber}?`)) {
                      removeBooking(detail.id);
                      setDetail(null);
                    }
                  }}
                  className="flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/25"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailRow({
  icon, label, children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-white/5 border border-white/10 p-3">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-cream/50 mb-1">
        <span className="text-cream/40">{icon}</span>
        {label}
      </div>
      {children}
    </div>
  );
}
