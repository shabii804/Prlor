"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useSettings } from "@/lib/settings-store";

/** Premium loading screen — shows for ~2.2s then fades out */
export function LoadingScreen() {
  const [show, setShow] = useState(true);
  const settings = useSettings((s) => s.settings);

  useEffect(() => {
    const t = setTimeout(() => setShow(false), 2200);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-marble-dark"
          exit={{ opacity: 0, transition: { duration: 0.6 } }}
        >
          {/* Logo mark */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="absolute inset-0 -m-8 rounded-full bg-gold/20 blur-2xl animate-pulse-gold" />
            <div className="relative font-display text-5xl md:text-6xl text-gradient-gold font-semibold tracking-wider">
              {settings.name.toUpperCase()}
            </div>
            <div className="relative font-serif-lux text-sm md:text-base tracking-[0.6em] text-cream/70 mt-1 text-center">
              SALON
            </div>
          </motion.div>

          {/* Progress bar */}
          <div className="relative mt-10 h-[2px] w-56 md:w-72 overflow-hidden rounded-full bg-white/10">
            <div className="absolute inset-y-0 left-0 animate-loader bg-gradient-to-r from-[var(--gold)] via-[var(--rose-gold)] to-[var(--gold)]" />
          </div>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="mt-6 font-serif-lux italic text-sm text-cream/60"
          >
            Where AI meets artistry…
          </motion.p>

          {/* Floating particles */}
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className="absolute block h-1 w-1 rounded-full bg-[var(--gold)] animate-gold-particle"
              style={{
                left: `${10 + i * 7}%`,
                bottom: "20%",
                animationDuration: `${4 + (i % 4) * 1.5}s`,
                animationDelay: `${i * 0.3}s`,
              }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
