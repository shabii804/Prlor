"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Mail, Phone, Lock, Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { useUI } from "@/lib/ui-store";
import { useAuth } from "@/lib/auth-store";
import { useToast } from "@/hooks/use-toast";

export function AuthModal() {
  const { authOpen, authMode, closeAuth, openAuth } = useUI();
  const { signup, customerLogin } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", phone: "", email: "",
    identifier: "", password: "",
  });

  const reset = () => setForm({ name: "", phone: "", email: "", identifier: "", password: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));

    if (authMode === "signup") {
      if (!form.name || !form.phone || !form.email || !form.password) {
        toast({ title: "Missing fields", description: "Please fill all fields.", variant: "destructive" });
        setLoading(false);
        return;
      }
      if (form.password.length < 6) {
        toast({ title: "Password too short", description: "Use at least 6 characters.", variant: "destructive" });
        setLoading(false);
        return;
      }
      const res = await signup({ name: form.name, phone: form.phone, email: form.email, password: form.password });
      if (res.ok) {
        toast({ title: `Welcome, ${form.name.split(" ")[0]}! 💖`, description: "Your account is ready. You can now book appointments." });
        reset(); closeAuth();
      } else {
        toast({ title: "Signup failed", description: res.error, variant: "destructive" });
      }
    } else {
      if (!form.identifier || !form.password) {
        toast({ title: "Missing fields", description: "Please enter your email/phone and password.", variant: "destructive" });
        setLoading(false);
        return;
      }
      const res = await customerLogin(form.identifier, form.password);
      if (res.ok) {
        toast({ title: "Welcome back! 💖", description: "You're logged in." });
        reset(); closeAuth();
      } else {
        toast({ title: "Login failed", description: res.error, variant: "destructive" });
      }
    }
    setLoading(false);
  };

  return (
    <AnimatePresence>
      {authOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={closeAuth}
          className="fixed inset-0 z-[78] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl bg-white border border-[var(--gold)]/25 shadow-deep overflow-hidden"
          >
            <div className="relative bg-gradient-to-br from-[var(--cream)] to-white px-6 py-7 border-b border-[var(--gold)]/15 text-center">
              <button onClick={closeAuth} aria-label="Close" className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[var(--soft-pink)] text-[var(--deep-plum)]/70 hover:text-[var(--gold)]">
                <X className="h-4 w-4" />
              </button>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] shadow-gold-glow mb-3">
                <Sparkles className="h-7 w-7 text-white" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[var(--deep-plum)]">
                {authMode === "signup" ? "Create Your Account" : "Welcome Back"}
              </h2>
              <p className="text-sm text-[var(--deep-plum)]/60 mt-1">
                {authMode === "signup" ? "Book appointments, leave reviews, and track history." : "Log in to view your bookings and profile."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {authMode === "signup" && (
                <>
                  <FormField icon={User} label="Full Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Aiman Ali" />
                  <FormField icon={Phone} label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder="+92 300 1234567" />
                  <FormField icon={Mail} label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="you@example.com" type="email" />
                </>
              )}
              {authMode === "login" && (
                <FormField icon={User} label="Email or Phone" value={form.identifier} onChange={(v) => setForm({ ...form, identifier: v })} placeholder="you@example.com" />
              )}
              <FormField icon={Lock} label="Password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} placeholder={authMode === "signup" ? "At least 6 characters" : "••••••••"} type="password" />

              <button type="submit" disabled={loading} className="group relative w-full flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-6 py-3.5 text-sm font-semibold shadow-md hover:scale-[1.02] transition-transform disabled:opacity-60">
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:translate-x-full transition-transform duration-700" />
                {loading ? (
                  <><Loader2 className="h-4 w-4 animate-spin relative z-10" /><span className="relative z-10">{authMode === "signup" ? "Creating…" : "Logging in…"}</span></>
                ) : (
                  <><span className="relative z-10">{authMode === "signup" ? "Create Account" : "Log In"}</span><ArrowRight className="h-4 w-4 relative z-10" /></>
                )}
              </button>

              <div className="text-center text-sm text-[var(--deep-plum)]/65">
                {authMode === "signup" ? (
                  <>Already have an account? <button type="button" onClick={() => { reset(); openAuth("login"); }} className="font-semibold text-[var(--gold)] hover:underline">Log in</button></>
                ) : (
                  <>New here? <button type="button" onClick={() => { reset(); openAuth("signup"); }} className="font-semibold text-[var(--gold)] hover:underline">Create an account</button></>
                )}
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function FormField({ icon: Icon, label, value, onChange, placeholder, type = "text" }: {
  icon: any; label: string; value: string; onChange: (v: string) => void; placeholder: string; type?: string;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-[var(--deep-plum)]/70 mb-1.5 block uppercase tracking-wider">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--deep-plum)]/40" />
        <input
          type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          className="w-full rounded-xl bg-[var(--cream)] border border-[var(--soft-pink)] pl-10 pr-4 py-2.5 text-sm text-[var(--deep-plum)] placeholder:text-[var(--deep-plum)]/40 outline-none focus:border-[var(--gold)]/60 focus:bg-white focus:ring-2 focus:ring-[var(--gold)]/15 transition-all"
        />
      </div>
    </div>
  );
}
