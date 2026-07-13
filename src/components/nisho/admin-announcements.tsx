"use client";

import { useState } from "react";
import {
  Plus, Trash2, X, Save, Bell, Tag, Crown, Sparkles, Calendar,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCustomerNotifications, type CustomerNotification } from "@/lib/customer-notifications-store";

const TYPE_OPTIONS: { value: CustomerNotification["type"]; label: string; icon: string }[] = [
  { value: "announcement", label: "General Announcement", icon: "📢" },
  { value: "new_package", label: "New Package", icon: "📦" },
  { value: "new_service", label: "New Service", icon: "✨" },
  { value: "new_deal", label: "New Deal / Offer", icon: "🏷️" },
  { value: "new_transformation", label: "New Transformation", icon: "🔄" },
  { value: "general", label: "Other", icon: "🔔" },
];

const LINK_OPTIONS = [
  { label: "No link", value: "" },
  { label: "Services section", value: "#services" },
  { label: "Packages section", value: "#packages" },
  { label: "Before/After section", value: "#transformation" },
  { label: "Reviews section", value: "#reviews" },
  { label: "Contact section", value: "#contact" },
];

export function AdminAnnouncements() {
  const notifications = useCustomerNotifications((s) => s.notifications);
  const addNotification = useCustomerNotifications((s) => s.addNotification);
  const removeNotification = useCustomerNotifications((s) => s.removeNotification);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    type: "announcement" as CustomerNotification["type"],
    title: "",
    message: "",
    icon: "📢",
    linkUrl: "",
  });

  const sorted = [...notifications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const save = () => {
    if (!form.title || !form.message) {
      alert("Please fill title and message");
      return;
    }
    addNotification({
      type: form.type,
      title: form.title,
      message: form.message,
      icon: form.icon,
      linkUrl: form.linkUrl || undefined,
    });
    setForm({ type: "announcement", title: "", message: "", icon: "📢", linkUrl: "" });
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-cream">Customer Announcements</h2>
          <p className="text-sm text-cream/60">{notifications.length} notifications · sent to all customers' bell icon</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-5 py-2.5 text-sm font-semibold shadow-md hover:scale-105 transition-transform"
        >
          <Plus className="h-4 w-4" /> New Announcement
        </button>
      </div>

      {/* List */}
      <div className="space-y-2">
        {sorted.length === 0 ? (
          <div className="text-center py-10 text-cream/40">
            <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No announcements sent yet</p>
          </div>
        ) : (
          sorted.map((n) => (
            <div key={n.id} className="rounded-2xl bg-[#241521] border border-white/10 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--gold)]/15 shrink-0">
                    <span className="text-lg">{n.icon}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-cream truncate">{n.title}</div>
                    <div className="text-xs text-cream/55 mt-0.5 line-clamp-2">{n.message}</div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="rounded-full bg-[var(--gold)]/10 px-2 py-0.5 text-[9px] font-semibold text-[var(--gold)] uppercase">{n.type.replace(/_/g, " ")}</span>
                      <span className="text-[10px] text-cream/40">{new Date(n.createdAt).toLocaleDateString("en-PK", { month: "short", day: "numeric" })}</span>
                      <span className="text-[10px] text-green-400">→ {n.readBy.length} read</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => { if (confirm("Delete this announcement?")) removeNotification(n.id); }}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 shrink-0"
                  aria-label="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Editor modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowForm(false)}
            className="fixed inset-0 z-[85] bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl bg-[#241521] border border-[var(--gold)]/30 shadow-deep my-8"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between bg-[#241521]/95 backdrop-blur-sm px-6 py-4 border-b border-white/10 rounded-t-3xl">
                <h3 className="font-display text-lg font-bold text-cream">New Announcement</h3>
                <button onClick={() => setShowForm(false)} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-cream/70 hover:bg-white/10"><X className="h-4 w-4" /></button>
              </div>

              <div className="p-6 space-y-4">
                {/* Type selector */}
                <div>
                  <label className="text-xs font-semibold text-cream/70 mb-2 block uppercase tracking-wider">Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {TYPE_OPTIONS.map((t) => (
                      <button
                        key={t.value}
                        onClick={() => setForm({ ...form, type: t.value, icon: t.icon })}
                        className={`flex flex-col items-center gap-1 rounded-xl p-2.5 border transition-all ${
                          form.type === t.value
                            ? "bg-[var(--gold)]/15 border-[var(--gold)]"
                            : "bg-white/5 border-white/10 hover:border-[var(--gold)]/40"
                        }`}
                      >
                        <span className="text-lg">{t.icon}</span>
                        <span className="text-[9px] text-cream/70 text-center leading-tight">{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Title *</label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="🎉 Grand Sale — 25% Off All Bridal Packages!"
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream placeholder:text-cream/40 outline-none focus:border-[var(--gold)]/50"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Message *</label>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Book your bridal package this month and get 25% off..."
                    rows={3}
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream placeholder:text-cream/40 outline-none focus:border-[var(--gold)]/50 resize-none"
                  />
                </div>

                {/* Icon */}
                <div>
                  <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Icon (emoji)</label>
                  <input
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    placeholder="📢"
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream text-center outline-none focus:border-[var(--gold)]/50"
                  />
                </div>

                {/* Link */}
                <div>
                  <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Link (scrolls customer to section)</label>
                  <select
                    value={form.linkUrl}
                    onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
                  >
                    {LINK_OPTIONS.map((o) => <option key={o.value} value={o.value} className="bg-[#241521]">{o.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="sticky bottom-0 flex items-center justify-end gap-2 bg-[#241521]/95 backdrop-blur-sm px-6 py-4 border-t border-white/10 rounded-b-3xl">
                <button onClick={() => setShowForm(false)} className="rounded-full px-5 py-2 text-sm text-cream/70 hover:text-cream">Cancel</button>
                <button onClick={save} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-6 py-2.5 text-sm font-semibold shadow-md hover:scale-105 transition-transform">
                  <Save className="h-4 w-4" /> Send to All Customers
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
