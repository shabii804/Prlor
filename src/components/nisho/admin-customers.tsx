"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Trash2, X, Plus, User, Phone, Mail, Calendar, ChevronDown,
  ShoppingBag, DollarSign, Clock,
} from "lucide-react";
import { useCustomers, type ManagedCustomer } from "@/lib/customers-store";
import { useBookings, type Booking } from "@/lib/bookings-store";

function fmtPrice(p: number): string {
  return `Rs ${p.toLocaleString()}`;
}

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric",
    });
  } catch {
    return iso;
  }
}

const STATUS_STYLES: Record<Booking["status"], string> = {
  Pending: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  Confirmed: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  Completed: "bg-green-500/15 text-green-300 border-green-500/30",
  Cancelled: "bg-gray-500/15 text-gray-400 border-gray-500/30",
};

export function CustomersAdmin() {
  const manualCustomers = useCustomers((s) => s.customers);
  const addCustomer = useCustomers((s) => s.addCustomer);
  const removeCustomer = useCustomers((s) => s.removeCustomer);
  const allCustomers = useCustomers((s) => s.allCustomers);
  const bookings = useBookings((s) => s.bookings);

  const customers = useMemo(() => allCustomers(), [allCustomers, manualCustomers, bookings]);

  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState({
    name: "", phone: "", email: "", notes: "",
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q)
    );
  }, [customers, query]);

  const bookingsForCustomer = (c: ManagedCustomer): Booking[] => {
    const normalize = (p: string) => p.replace(/\D/g, "");
    const phone = normalize(c.phone);
    return bookings
      .filter((b) => normalize(b.phone) === phone)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const handleAdd = () => {
    if (!draft.name.trim() || !draft.phone.trim()) return;
    addCustomer({
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      email: draft.email.trim() || undefined,
      notes: draft.notes.trim() || undefined,
      totalBookings: 0,
      totalSpent: 0,
    });
    setDraft({ name: "", phone: "", email: "", notes: "" });
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-cream">Customers</h2>
          <p className="text-xs text-cream/60">{customers.length} customers · manual + derived from bookings</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] px-4 py-2 text-xs font-semibold text-white shadow-lg hover:opacity-90 transition-opacity"
        >
          <Plus className="h-3.5 w-3.5" /> Add Customer
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/40" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, phone, or email"
          className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-cream placeholder:text-cream/40 outline-none focus:border-[var(--gold)]/50 transition-colors"
        />
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#241521] p-12 text-center text-sm text-cream/40">
            No customers found.
          </div>
        ) : (
          filtered.map((c) => {
            const isExpanded = expanded === c.id;
            const cBookings = isExpanded ? bookingsForCustomer(c) : [];
            const isManual = !c.id.startsWith("derived-");
            return (
              <div
                key={c.id}
                className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]"
              >
                <div className="flex items-center gap-3 p-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)]/30 to-[var(--rose-gold)]/20 text-sm font-bold text-[var(--gold)]">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-cream">{c.name}</h3>
                      {isManual && (
                        <span className="rounded-full bg-[var(--gold)]/15 px-1.5 py-0.5 text-[10px] font-medium text-[var(--gold)]">
                          Manual
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-3 text-[11px] text-cream/60">
                      <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</span>
                      {c.email ? (
                        <span className="hidden sm:flex items-center gap-1 truncate">
                          <Mail className="h-3 w-3" />{c.email}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="hidden sm:flex items-center gap-3 text-right">
                    <div>
                      <div className="text-sm font-bold text-cream">{c.totalBookings}</div>
                      <div className="text-[10px] text-cream/50">bookings</div>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[var(--gold)]">{fmtPrice(c.totalSpent)}</div>
                      <div className="text-[10px] text-cream/50">spent</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setExpanded(isExpanded ? null : c.id)}
                    aria-label={isExpanded ? "Collapse" : "Expand"}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-cream/70 hover:bg-white/5"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                    />
                  </button>
                  {isManual && (
                    <button
                      onClick={() => {
                        if (confirm(`Delete customer "${c.name}"?`)) removeCustomer(c.id);
                      }}
                      aria-label="Delete customer"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-cream/70 hover:bg-rose-500/15 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-t border-white/5"
                    >
                      <div className="p-3 space-y-2">
                        {/* Mobile stats */}
                        <div className="flex sm:hidden gap-3 mb-2">
                          <div className="flex-1 rounded-lg bg-white/5 p-2 text-center">
                            <div className="text-sm font-bold text-cream">{c.totalBookings}</div>
                            <div className="text-[10px] text-cream/50">bookings</div>
                          </div>
                          <div className="flex-1 rounded-lg bg-white/5 p-2 text-center">
                            <div className="text-sm font-bold text-[var(--gold)]">{fmtPrice(c.totalSpent)}</div>
                            <div className="text-[10px] text-cream/50">spent</div>
                          </div>
                        </div>

                        {c.lastVisit && (
                          <div className="flex items-center gap-1.5 text-[11px] text-cream/50">
                            <Clock className="h-3 w-3" />
                            Last visit: {fmtDate(c.lastVisit)}
                          </div>
                        )}

                        {c.notes && (
                          <div className="rounded-lg bg-white/5 p-2 text-xs text-cream/70">
                            <span className="font-semibold text-cream/80">Notes:</span> {c.notes}
                          </div>
                        )}

                        <div className="text-[11px] font-semibold uppercase tracking-wider text-cream/50 pt-1">
                          Booking History ({cBookings.length})
                        </div>
                        {cBookings.length === 0 ? (
                          <div className="rounded-lg bg-white/5 p-3 text-center text-xs text-cream/40">
                            No bookings on record yet.
                          </div>
                        ) : (
                          <div className="max-h-64 overflow-y-auto space-y-1.5">
                            {cBookings.map((b) => (
                              <div
                                key={b.id}
                                className="flex items-center gap-3 rounded-lg bg-white/5 p-2"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-cream truncate">
                                      {b.serviceName}
                                    </span>
                                    <span
                                      className={`rounded-full border px-1.5 py-0.5 text-[10px] ${STATUS_STYLES[b.status]}`}
                                    >
                                      {b.status}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-[10px] text-cream/50 mt-0.5">
                                    <Calendar className="h-2.5 w-2.5" />
                                    {fmtDate(b.date)} · {b.time}
                                    <ShoppingBag className="h-2.5 w-2.5 ml-1" />
                                    {fmtPrice(b.servicePrice)}
                                  </div>
                                </div>
                                <span className="font-mono text-[10px] text-cream/40">{b.appointmentNumber}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>

      {/* Add customer modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-3 md:p-6"
            onClick={() => setShowAdd(false)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#241521]"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#241521] px-5 py-3.5">
                <div>
                  <h3 className="font-display text-base font-bold text-cream">Add Manual Customer</h3>
                  <p className="text-[11px] text-cream/50">Manually tracked customer record</p>
                </div>
                <button
                  onClick={() => setShowAdd(false)}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-cream/70 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                <Field label="Name *">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/40" />
                    <input
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      placeholder="Customer name"
                      className={`${inputCls} pl-10`}
                    />
                  </div>
                </Field>
                <Field label="Phone *">
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/40" />
                    <input
                      value={draft.phone}
                      onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                      placeholder="+92 300 1234567"
                      className={`${inputCls} pl-10`}
                    />
                  </div>
                </Field>
                <Field label="Email (optional)">
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/40" />
                    <input
                      value={draft.email}
                      onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                      placeholder="customer@example.com"
                      className={`${inputCls} pl-10`}
                    />
                  </div>
                </Field>
                <Field label="Notes (optional)">
                  <textarea
                    value={draft.notes}
                    onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                    rows={3}
                    placeholder="Preferences, allergies, etc."
                    className={`${inputCls} resize-none`}
                  />
                </Field>
              </div>

              <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-white/10 bg-[#241521] px-5 py-3">
                <button
                  onClick={() => setShowAdd(false)}
                  className="rounded-full bg-white/5 px-4 py-2 text-xs font-medium text-cream/70 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAdd}
                  disabled={!draft.name.trim() || !draft.phone.trim()}
                  className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] px-5 py-2 text-xs font-semibold text-white shadow-lg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <DollarSign className="h-3.5 w-3.5" /> Add Customer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const inputCls =
  "w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-cream placeholder:text-cream/40 outline-none focus:border-[var(--gold)]/50 transition-colors";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">{label}</label>
      {children}
    </div>
  );
}
