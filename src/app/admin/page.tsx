"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Shield, Lock, Mail, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-store";
import { useToast } from "@/hooks/use-toast";

export default function AdminLoginPage() {
  const router = useRouter();
  const { adminLogin, currentUser } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // If already logged in as admin, redirect to dashboard
  useEffect(() => {
    if (currentUser?.isAdmin) {
      router.replace("/admin/dashboard");
    }
  }, [currentUser, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({ title: "Missing fields", description: "Please enter your email and password.", variant: "destructive" });
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));

    const res = await adminLogin(email, password);
    if (res.ok) {
      toast({ title: "Admin access granted ✓", description: "Redirecting to dashboard…" });
      router.push("/admin/dashboard");
    } else {
      toast({ title: "Access denied", description: res.error, variant: "destructive" });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md"
      >
        {/* Background glow */}
        <div className="absolute -inset-20 bg-gradient-radial from-[var(--gold)]/5 to-transparent opacity-50 pointer-events-none" />

        <div className="relative rounded-3xl bg-[#0f0f0f] border border-[var(--gold)]/30 shadow-deep overflow-hidden">
          {/* Header */}
          <div className="relative bg-gradient-to-br from-[var(--gold)]/10 to-transparent px-6 py-8 border-b border-white/10 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] shadow-gold-glow mb-4">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <h1 className="font-display text-2xl font-bold text-cream">Admin Login</h1>
            <p className="text-sm text-cream/60 mt-1">Authorized personnel only</p>
          </div>

          {/* Login form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div>
              <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/40" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@salon.com"
                  className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-3 text-sm text-cream placeholder:text-cream/40 outline-none focus:border-[var(--gold)]/50 focus:ring-2 focus:ring-[var(--gold)]/15 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/40" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-3 text-sm text-cream placeholder:text-cream/40 outline-none focus:border-[var(--gold)]/50 focus:ring-2 focus:ring-[var(--gold)]/15 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-6 py-3.5 text-sm font-semibold shadow-md hover:scale-[1.02] transition-transform disabled:opacity-60"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:translate-x-full transition-transform duration-700" />
              {loading ? (
                <><Loader2 className="h-4 w-4 animate-spin relative z-10" /><span className="relative z-10">Logging in…</span></>
              ) : (
                <><span className="relative z-10">Login to Dashboard</span><ArrowRight className="h-4 w-4 relative z-10" /></>
              )}
            </button>

            <p className="text-center text-[11px] text-cream/35 pt-2 flex items-center justify-center gap-1">
              <Lock className="h-3 w-3" /> Secure admin access · Customers cannot access this area
            </p>
          </form>
        </div>

        {/* Back to main site */}
        <div className="text-center mt-6">
          <a href="/" className="text-sm text-cream/40 hover:text-[var(--gold)] transition-colors">
            ← Back to main site
          </a>
        </div>
      </motion.div>
    </div>
  );
}