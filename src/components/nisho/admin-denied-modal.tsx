"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Shield, Lock } from "lucide-react";
import { useUI } from "@/lib/ui-store";

export function AdminDeniedModal() {
  const { adminDeniedOpen, closeAdminDenied, openAdminAuth } = useUI();

  return (
    <AnimatePresence>
      {adminDeniedOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={closeAdminDenied}
          className="fixed inset-0 z-[82] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl bg-white border border-rose-500/20 shadow-deep overflow-hidden"
          >
            <button onClick={closeAdminDenied} aria-label="Close" className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--cream)] text-[var(--deep-plum)]/70 hover:text-rose-500">
              <X className="h-4 w-4" />
            </button>
            <div className="p-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/10 border-2 border-rose-500/20 mb-4">
                <Lock className="h-8 w-8 text-rose-500" />
              </div>
              <h2 className="font-display text-xl font-bold text-[var(--deep-plum)] mb-2">Access Denied</h2>
              <p className="text-sm text-[var(--deep-plum)]/60 leading-relaxed mb-5">
                The admin panel is restricted to authorized staff only. Please log in with an admin account to continue.
              </p>
              <button
                onClick={() => { closeAdminDenied(); openAdminAuth(); }}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-6 py-3 text-sm font-semibold shadow-md hover:scale-[1.02] transition-transform"
              >
                <Shield className="h-4 w-4" /> Admin Login
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
