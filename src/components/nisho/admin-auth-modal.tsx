"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Shield, Lock, Mail, User, Phone, ArrowRight, Loader2, AlertTriangle } from "lucide-react";
import { useUI } from "@/lib/ui-store";
import { useAuth } from "@/lib/auth-store";
import { useToast } from "@/hooks/use-toast";

export function AdminAuthModal() {
  const { adminAuthOpen, closeAdminAuth, openAdmin } = useUI();
  const { adminLogin, createAdminAccount, hasAdminAccount } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "setup">("login");
  const [form, setForm] = useState({
    email: "", password: "",
    name: "", phone: "",
  });

  // Check if any admin account exists — if not, show setup mode
  const adminExists = hasAdminAccount();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));

    if (mode === "setup" || (!adminExists && form.name)) {
      // First-run admin setup
      if (!form.name || !form.email || !form.phone || !form.password) {
        toast({ title: "Missing fields", description: "Please fill all fields to create the admin account.", variant: "destructive" });
        setLoading(false);
        return;
      }
      if (form.password.length < 8) {
        toast({ title: "Password too short", description: "Admin password must be at least 8 characters.", variant: "destructive" });
        setLoading(false);
        return;
      }
      const res = await createAdminAccount({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      if (res.ok) {
        toast({ title: "Admin account created ✓", description: "Redirecting to dashboard…" });
        closeAdminAuth();
        openAdmin();
      } else {
        toast({ title: "Setup failed", description: res.error, variant: "destructive" });
      }
    } else {
      // Admin login
      if (!form.email || !form.password) {
        toast({ title: "Missing fields", description: "Please enter your admin email and password.", variant: "destructive" });
        setLoading(false);
        return;
      }
      const res = await adminLogin(form.email, form.password);
      if (res.ok) {
        toast({ title: "Admin access granted ✓", description: "Redirecting to dashboard…" });
        closeAdminAuth();
        openAdmin();
      } else {
        toast({ title: "Access denied", description: res.error, variant: "destructive" });
      }
    }
    setLoading(false);
  };

  const reset = () => setForm({ email: "", password: "", name: "", phone: "" });

  return (
    <AnimatePresence>
      {adminAuthOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={closeAdminAuth}
          className="fixed inset-0 z-[79] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl bg-[#0f0f0f] border border-[var(--gold)]/30 shadow-deep overflow-hidden"
          >
            {/* Header */}
            <div className="relative bg-gradient-to-br from-[var(--gold)]/10 to-transparent px-6 py-7 border-b border-white/10 text-center">
              <button onClick={closeAdminAuth} aria-label="Close" className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-cream/70 hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] shadow-gold-glow mb-3">
                <Shield className="h-7 w-7 text-white" />
              </div>
              <h2 className="font-display text-2xl font-bold text-cream">
                {mode === "setup" || (!adminExists && form.name) ? "Admin Setup" : "Admin Login"}
              </h2>
              <p className="text-sm text-cream/60 mt-1">
                {mode === "setup" || (!adminExists && form.name)
                  ? "Create the first administrator account"
                  : "Authorized personnel only"}
              </p>
            </div>

            {/* First-run notice */}
            {!adminExists && mode === "login" && (
              <div className="mx-6 mt-4 rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-amber-300 font-medium">No admin account exists yet.</p>
                  <button onClick={() => { setMode("setup"); reset(); }} className="text-xs text-amber-400 hover:underline mt-0.5">
                    Click here to create the first admin account →
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {(mode === "setup" || (!adminExists && form.name)) && (
                <>
                  <AdminField icon={User} label="Admin Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Nisho Khan" />
                  <AdminField icon={Phone} label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder="+92 300 0000000" />
                </>
              )}
              <AdminField icon={Mail} label="Admin Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="admin@salon.com" type="email" />
              <AdminField icon={Lock} label="Password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} placeholder={mode === "setup" ? "At least 8 characters" : "••••••••"} type="password" />

              <button type="submit" disabled={loading} className="group relative w-full flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-6 py-3.5 text-sm font-semibold shadow-md hover:scale-[1.02] transition-transform disabled:opacity-60">
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:translate-x-full transition-transform duration-700" />
                {loading ? (
                  <><Loader2 className="h-4 w-4 animate-spin relative z-10" /><span className="relative z-10">{mode === "setup" ? "Creating admin…" : "Logging in…"}</span></>
                ) : (
                  <><span className="relative z-10">{mode === "setup" || (!adminExists && form.name) ? "Create Admin Account" : "Login to Dashboard"}</span><ArrowRight className="h-4 w-4 relative z-10" /></>
                )}
              </button>

              {/* Mode toggle */}
              {adminExists && (
                <div className="text-center text-sm text-cream/50">
                  {mode === "setup" ? (
                    <button type="button" onClick={() => { setMode("login"); reset(); }} className="hover:text-cream">← Back to login</button>
                  ) : null}
                </div>
              )}

              <p className="text-center text-[11px] text-cream/35 pt-2 flex items-center justify-center gap-1">
                <Lock className="h-3 w-3" /> Secure admin access · Customers cannot access this area
              </p>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AdminField({ icon: Icon, label, value, onChange, placeholder, type = "text" }: {
  icon: any; label: string; value: string; onChange: (v: string) => void; placeholder: string; type?: string;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/40" />
        <input
          type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-cream placeholder:text-cream/40 outline-none focus:border-[var(--gold)]/50 focus:ring-2 focus:ring-[var(--gold)]/15 transition-all"
        />
      </div>
    </div>
  );
}
