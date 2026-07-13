"use client";

import { motion } from "framer-motion";
import { Sparkles, Calendar, Phone } from "lucide-react";
import { Reveal } from "./reveal";
import { useUI } from "@/lib/ui-store";
import { useSettings } from "@/lib/settings-store";

export function FinalCTA() {
  const { openBooking } = useUI();
  const settings = useSettings((s) => s.settings);

  return (
    <section className="relative py-20 md:py-28 bg-gradient-to-br from-[var(--cream)] via-white to-[var(--soft-pink)] overflow-hidden">
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-[800px] rounded-full bg-[var(--gold)]/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-black/5 blur-3xl" />

      <div className="relative mx-auto max-w-4xl px-4 md:px-8 text-center">
        <Reveal>
          <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[var(--gold)]/30 px-4 py-1.5 text-xs font-medium text-[var(--gold)] shadow-sm mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            Ready when you are
          </div>

          <h2 className="font-display text-4xl md:text-6xl font-bold text-[var(--deep-plum)] leading-tight">
            {settings.name} is ready to elevate your look.
            <br className="hidden sm:block" /> Your beauty story starts here.
          </h2>

          <p className="mt-5 max-w-xl mx-auto text-[var(--deep-plum)]/70 text-base md:text-lg leading-relaxed">
            {settings.tagline || "Book your appointment in seconds. Our team will confirm your slot and prepare everything for your visit."}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center items-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => openBooking()}
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-8 py-4 text-base font-semibold shadow-md"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:translate-x-full transition-transform duration-700" />
              <Calendar className="h-5 w-5 relative z-10" />
              <span className="relative z-10">Book Appointment</span>
            </motion.button>

            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--deep-plum)]/15 bg-white px-7 py-4 text-base font-semibold text-[var(--deep-plum)] hover:border-[var(--gold)]/40 hover:text-[var(--gold)] transition-colors"
            >
              <Phone className="h-5 w-5" />
              {settings.phone}
            </a>
          </div>

          <p className="mt-6 text-xs text-[var(--deep-plum)]/50">
            Mon–Sat · 10 AM – 9 PM · Gulberg III, Lahore
          </p>
        </Reveal>
      </div>
    </section>
  );
}
