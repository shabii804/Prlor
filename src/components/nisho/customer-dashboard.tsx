"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, User, Calendar, Star, Clock, CheckCircle2, Sparkles, LogOut,
  Mail, Phone, Edit3, Save, MessageSquare,
} from "lucide-react";
import { useUI } from "@/lib/ui-store";
import { useAuth } from "@/lib/auth-store";
import { useBookings } from "@/lib/bookings-store";
import { useReviews } from "@/lib/reviews-store";
import { useToast } from "@/hooks/use-toast";

const TABS = [
  { id: "overview", label: "Overview", icon: User },
  { id: "bookings", label: "My Bookings", icon: Calendar },
  { id: "reviews", label: "My Reviews", icon: Star },
  { id: "account", label: "Account", icon: User },
];

export function CustomerDashboard() {
  const { dashboardView, closeDashboard, openAuth } = useUI();
  const currentUser = useAuth((s) => s.currentUser);
  const logout = useAuth((s) => s.logout);
  const updateProfile = useAuth((s) => s.updateProfile);
  const [tab, setTab] = useState("overview");
  const open = dashboardView === "customer";

  // Always subscribe to stores (hooks must be called unconditionally)
  const bookings = useBookings((s) => s.bookings);
  const reviews = useReviews((s) => s.reviews);
  const loadBookings = useBookings((s) => s.loadBookings);
  void bookings; void reviews;

  useEffect(() => {
    if (open && currentUser) {
      void loadBookings();
    }
  }, [open, currentUser, loadBookings]);

  // If not logged in, show auth prompt
  if (open && !currentUser) {
    return (
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-[#0a0a0a] flex items-center justify-center p-6">
            <div className="relative w-full max-w-md rounded-3xl bg-white border border-[var(--gold)]/25 shadow-deep overflow-hidden">
              <button onClick={closeDashboard} aria-label="Close" className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--cream)] text-[var(--deep-plum)]/70 hover:text-[var(--gold)]">
                <X className="h-4 w-4" />
              </button>
              <div className="p-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] shadow-gold-glow mb-4">
                  <User className="h-8 w-8 text-white" />
                </div>
                <h2 className="font-display text-2xl font-bold text-[var(--deep-plum)] mb-2">Sign in to continue</h2>
                <p className="text-sm text-[var(--deep-plum)]/65 mb-6">Create an account or log in to view your booking history, leave reviews, and manage your profile.</p>
                <div className="flex flex-col gap-2">
                  <button onClick={() => { closeDashboard(); openAuth("signup"); }} className="group relative w-full flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-6 py-3.5 text-sm font-semibold shadow-md hover:scale-[1.02] transition-transform">
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:translate-x-full transition-transform duration-700" />
                    <Sparkles className="h-4 w-4 relative z-10" /><span className="relative z-10">Create Account</span>
                  </button>
                  <button onClick={() => { closeDashboard(); openAuth("login"); }} className="w-full rounded-full border border-[var(--soft-pink)] bg-white text-[var(--deep-plum)] px-6 py-3 text-sm font-semibold hover:border-[var(--gold)]/40 hover:text-[var(--gold)] transition-all">
                    I already have an account
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  if (!open || !currentUser) return null;

  const user = currentUser;
  const myBookings = useBookings.getState().userBookings(user.id, user.phone);
  const myReviews = useReviews.getState().userReviews(user.id);
  const stats = {
    totalBookings: myBookings.length,
    completed: myBookings.filter((b) => b.status === "Completed").length,
    upcoming: myBookings.filter((b) => b.status === "Confirmed" || b.status === "Pending").length,
    totalSpent: myBookings.filter((b) => b.status !== "Cancelled").reduce((s, b) => s + (b.servicePrice || 0), 0),
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-[#0a0a0a]">
          <div className="h-full flex flex-col">
            <header className="flex items-center justify-between gap-3 px-4 md:px-6 py-3 border-b border-white/10 bg-[#0f0f0f]">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)]">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h1 className="font-display text-base font-bold text-cream">My Account</h1>
                  <p className="text-[10px] text-cream/50">Welcome back, {user.name.split(" ")[0]} ✨</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => { logout(); closeDashboard(); }} className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-4 py-2 text-xs text-cream/70 hover:text-rose-400 hover:border-rose-500/30 transition-all">
                  <LogOut className="h-3.5 w-3.5" /> Logout
                </button>
                <button onClick={closeDashboard} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-cream/70 hover:bg-white/10">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
              <aside className="w-16 md:w-56 border-r border-white/10 bg-[#0f0f0f] overflow-y-auto no-scrollbar shrink-0">
                <nav className="p-2 md:p-3 space-y-0.5">
                  {TABS.map((t) => {
                    const Icon = t.icon;
                    const active = tab === t.id;
                    return (
                      <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-3 rounded-xl px-2 md:px-3 py-2.5 text-xs md:text-sm font-medium transition-all w-full ${active ? "bg-gradient-to-r from-[var(--gold)]/20 to-[var(--gold-dark)]/15 text-[var(--gold)] border border-[var(--gold)]/30" : "text-cream/70 hover:bg-white/5 hover:text-cream"}`}>
                        <Icon className="h-4 w-4 shrink-0 mx-auto md:mx-0" />
                        <span className="hidden md:inline">{t.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </aside>

              <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#0a0a0a]">
                <AnimatePresence mode="wait">
                  <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                    {/* OVERVIEW */}
                    {tab === "overview" && (
                      <div className="space-y-5">
                        <div className="rounded-3xl bg-gradient-to-br from-[var(--gold)]/20 via-[var(--gold-dark)]/15 to-[var(--gold)]/10 border border-[var(--gold)]/30 p-6 relative overflow-hidden">
                          <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-[var(--gold)]/20 blur-3xl" />
                          <div className="relative flex items-center gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] text-2xl font-bold text-white">{user.name.charAt(0)}</div>
                            <div>
                              <h2 className="font-display text-2xl font-bold text-cream">{user.name}</h2>
                              <p className="text-sm text-cream/65 mt-0.5">{user.email}</p>
                              <p className="text-xs text-cream/50">{user.phone}</p>
                            </div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                          {[
                            { label: "Total Bookings", value: stats.totalBookings, icon: Calendar, color: "var(--gold)" },
                            { label: "Completed", value: stats.completed, icon: CheckCircle2, color: "#22c55e" },
                            { label: "Upcoming", value: stats.upcoming, icon: Clock, color: "#f59e0b" },
                            { label: "Total Spent", value: `Rs ${(stats.totalSpent / 1000).toFixed(0)}K`, icon: Star, color: "var(--gold)" },
                          ].map((s) => {
                            const Icon = s.icon;
                            return (
                              <div key={s.label} className="rounded-2xl bg-[#0f0f0f] border border-white/10 p-4">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl mb-2" style={{ background: s.color + "20" }}>
                                  <Icon className="h-4 w-4" style={{ color: s.color }} />
                                </div>
                                <div className="font-display text-xl font-bold text-cream">{s.value}</div>
                                <div className="text-[11px] text-cream/60 mt-0.5">{s.label}</div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="rounded-2xl bg-[#0f0f0f] border border-white/10 p-5">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-display text-base font-bold text-cream">Recent Bookings</h3>
                            <button onClick={() => setTab("bookings")} className="text-xs text-[var(--gold)] hover:underline">View all</button>
                          </div>
                          <div className="space-y-2">
                            {myBookings.length === 0 ? (
                              <div className="text-center text-cream/40 text-sm py-6">No bookings yet</div>
                            ) : (
                              myBookings.slice(0, 3).map((b) => (
                                <div key={b.id} className="flex items-center gap-3 rounded-xl bg-white/3 p-3">
                                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--gold)]/15">
                                    <Calendar className="h-4 w-4 text-[var(--gold)]" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-sm font-medium text-cream truncate">{b.serviceName}</div>
                                    <div className="text-[11px] text-cream/50">{new Date(b.date).toLocaleDateString("en-PK", { month: "short", day: "numeric" })} · {b.time}</div>
                                  </div>
                                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${b.status === "Completed" ? "bg-green-500/15 text-green-400 border-green-500/30" : b.status === "Cancelled" ? "bg-gray-500/15 text-gray-400 border-gray-500/30" : "bg-rose-500/15 text-rose-400 border-rose-500/30"}`}>{b.status}</span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* BOOKINGS */}
                    {tab === "bookings" && (
                      <div className="space-y-4">
                        <div>
                          <h2 className="font-display text-2xl font-bold text-cream">My Bookings</h2>
                          <p className="text-sm text-cream/60">{myBookings.length} bookings in your history</p>
                        </div>
                        <div className="space-y-2">
                          {myBookings.length === 0 ? (
                            <div className="rounded-2xl bg-[#0f0f0f] border border-white/10 p-10 text-center">
                              <Calendar className="h-10 w-10 mx-auto text-cream/30 mb-2" />
                              <h3 className="font-display text-base font-semibold text-cream">No bookings yet</h3>
                              <p className="text-sm text-cream/55 mt-1">Book your first appointment!</p>
                            </div>
                          ) : (
                            myBookings.map((b) => (
                              <div key={b.id} className="rounded-2xl bg-[#0f0f0f] border border-white/10 p-4">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--gold)]/15">
                                      <Calendar className="h-5 w-5 text-[var(--gold)]" />
                                    </div>
                                    <div>
                                      <div className="text-sm font-semibold text-cream">{b.serviceName}</div>
                                      <div className="text-xs text-cream/55 mt-0.5 flex items-center gap-1.5">
                                        <Clock className="h-3 w-3" /> {new Date(b.date).toLocaleDateString("en-PK", { weekday: "short", month: "short", day: "numeric" })} · {b.time}
                                      </div>
                                      <div className="text-[11px] text-cream/45 mt-0.5">APT #{b.appointmentNumber} · {b.staffName || "Auto"} · Rs {(b.servicePrice || 0).toLocaleString()}</div>
                                    </div>
                                  </div>
                                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${b.status === "Completed" ? "bg-green-500/15 text-green-400 border-green-500/30" : b.status === "Confirmed" ? "bg-blue-500/15 text-blue-400 border-blue-500/30" : b.status === "Cancelled" ? "bg-gray-500/15 text-gray-400 border-gray-500/30" : "bg-rose-500/15 text-rose-400 border-rose-500/30"}`}>{b.status}</span>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}

                    {/* REVIEWS */}
                    {tab === "reviews" && <MyReviews userId={user.id} userName={user.name} />}

                    {/* ACCOUNT */}
                    {tab === "account" && <AccountSettings user={user} updateProfile={updateProfile} />}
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

function MyReviews({ userId, userName }: { userId: string; userName: string }) {
  const allReviews = useReviews((s) => s.reviews);
  const myReviews = allReviews.filter((r) => r.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const allBookings = useBookings((s) => s.bookings);
  const myBookings = useBookings.getState().userBookings(userId);
  const completedBookings = myBookings.filter((b) => b.status === "Completed");
  const addReview = useReviews((s) => s.addReview);
  const canReview = (bookingId: string) => !allReviews.some((r) => r.bookingId === bookingId && r.userId === userId);
  const { toast } = useToast();
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");

  const submit = (bookingId: string, serviceName: string, serviceId: string) => {
    if (!text.trim()) { toast({ title: "Please write your review", variant: "destructive" }); return; }
    addReview({ userId, userName, bookingId, serviceId, serviceName, rating: rating as 1 | 2 | 3 | 4 | 5, text: text.trim(), status: "Pending" });
    toast({ title: "Review submitted! ✨", description: "It will appear after admin approval." });
    setReviewing(null); setRating(5); setText("");
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-bold text-cream">My Reviews</h2>
        <p className="text-sm text-cream/60">{myReviews.length} reviews · {completedBookings.filter((b) => canReview(b.id)).length} pending to review</p>
      </div>
      {completedBookings.filter((b) => canReview(b.id)).length > 0 && (
        <div className="rounded-2xl bg-[#0f0f0f] border border-[var(--gold)]/20 p-5">
          <h3 className="font-display text-base font-bold text-cream mb-3 flex items-center gap-2"><MessageSquare className="h-4 w-4 text-[var(--gold)]" /> Pending Reviews</h3>
          <div className="space-y-2">
            {completedBookings.filter((b) => canReview(b.id)).map((b) => (
              <div key={b.id} className="rounded-xl bg-white/3 p-3">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="text-sm font-medium text-cream">{b.serviceName}</div>
                    <div className="text-[11px] text-cream/50">{new Date(b.date).toLocaleDateString("en-PK", { month: "short", day: "numeric" })}</div>
                  </div>
                  <button onClick={() => { setReviewing(b.id); setRating(5); setText(""); }} className="rounded-full bg-[var(--gold)]/20 px-3 py-1.5 text-xs font-semibold text-[var(--gold)] hover:bg-[var(--gold)]/30">Write Review</button>
                </div>
                {reviewing === b.id && (
                  <div className="mt-3 pt-3 border-t border-white/10 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-cream/60">Rating:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}>
                            <Star className={`h-5 w-5 ${n <= rating ? "fill-[var(--gold)] text-[var(--gold)]" : "text-cream/30"}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Share your experience..." rows={3} className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream placeholder:text-cream/40 outline-none focus:border-[var(--gold)]/50 resize-none" />
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => setReviewing(null)} className="rounded-full px-4 py-2 text-xs text-cream/60 hover:text-cream">Cancel</button>
                      <button onClick={() => submit(b.id, b.serviceName, b.serviceId)} className="rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-5 py-2 text-xs font-semibold hover:scale-105 transition-transform">Submit Review</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="rounded-2xl bg-[#0f0f0f] border border-white/10 p-5">
        <h3 className="font-display text-base font-bold text-cream mb-3">Your Reviews</h3>
        {myReviews.length === 0 ? (
          <div className="text-center text-cream/40 text-sm py-6"><Star className="h-8 w-8 mx-auto mb-2 opacity-50" />You haven&apos;t submitted any reviews yet.</div>
        ) : (
          <div className="space-y-3">
            {myReviews.map((r) => (
              <div key={r.id} className="rounded-xl bg-white/3 p-3">
                <div className="flex items-center justify-between mb-1">
                  <div className="text-sm font-medium text-cream">{r.serviceName}</div>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold border ${r.status === "Approved" ? "bg-green-500/15 text-green-400 border-green-500/30" : r.status === "Rejected" ? "bg-rose-500/15 text-rose-400 border-rose-500/30" : "bg-amber-500/15 text-amber-400 border-amber-500/30"}`}>{r.status}</span>
                </div>
                <div className="flex gap-0.5 mb-1.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-[var(--gold)] text-[var(--gold)]" : "text-cream/20"}`} />
                  ))}
                </div>
                <p className="text-xs text-cream/70">{r.text}</p>
                <div className="text-[10px] text-cream/40 mt-1.5">{new Date(r.createdAt).toLocaleDateString("en-PK", { month: "short", day: "numeric", year: "numeric" })}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AccountSettings({ user, updateProfile }: { user: any; updateProfile: (patch: any) => void }) {
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user.name, phone: user.phone, email: user.email });

  const save = () => {
    updateProfile(form);
    setEditing(false);
    toast({ title: "Profile updated ✓", description: "Your changes have been saved." });
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-bold text-cream">Account Settings</h2>
        <p className="text-sm text-cream/60">Manage your personal information</p>
      </div>
      <div className="rounded-2xl bg-[#0f0f0f] border border-white/10 p-6">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/10">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] text-2xl font-bold text-white">{user.name.charAt(0)}</div>
          <div>
            <div className="font-display text-lg font-bold text-cream">{user.name}</div>
            <div className="text-xs text-cream/55">Member since {new Date(user.createdAt).toLocaleDateString("en-PK", { month: "long", year: "numeric" })}</div>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/40" />
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} disabled={!editing} className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50 disabled:opacity-60" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Phone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/40" />
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} disabled={!editing} className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50 disabled:opacity-60" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/40" />
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} disabled={!editing} className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50 disabled:opacity-60" />
            </div>
          </div>
        </div>
        <div className="mt-6 flex gap-2 justify-end">
          {editing ? (
            <>
              <button onClick={() => { setForm({ name: user.name, phone: user.phone, email: user.email }); setEditing(false); }} className="rounded-full px-5 py-2 text-sm text-cream/60 hover:text-cream">Cancel</button>
              <button onClick={save} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-5 py-2 text-sm font-semibold hover:scale-105 transition-transform">
                <Save className="h-4 w-4" /> Save Changes
              </button>
            </>
          ) : (
            <button onClick={() => setEditing(true)} className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 text-cream px-5 py-2 text-sm font-semibold hover:bg-white/10">
              <Edit3 className="h-4 w-4" /> Edit Profile
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
