"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ChevronDown, Calendar, ArrowRight, Star } from "lucide-react";
import { useUI } from "@/lib/ui-store";
import { useSettings } from "@/lib/settings-store";

export function HeroSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // Slow bg zoom + slight parallax
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const { openBooking } = useUI();
  const settings = useSettings((s) => s.settings);

  return (
    <section
      ref={ref}
      id="top"
      className="relative min-h-[88svh] w-full overflow-hidden bg-[#0a0a0a]"
    >
      {/* Premium salon background image with slow zoom */}
      <motion.div style={{ scale: bgScale, y: bgY }} className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?w=1920&h=1080&fit=crop&q=80"
          alt="Luxury salon interior"
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
        />
        {/* Subtle dark overlay for text contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/80 via-[#0a0a0a]/55 to-[#0a0a0a]/95" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/70 via-transparent to-[#0a0a0a]/40" />
      </motion.div>

      {/* Content */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 flex min-h-[88svh] flex-col items-center justify-center px-6 text-center pt-16 pb-12"
      >
        {/* Rating badge */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mb-7"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-white/8 backdrop-blur-md border border-[var(--gold)]/30 px-4 py-1.5 text-xs md:text-sm text-white/90 shadow-md">
            <Star className="h-3.5 w-3.5 fill-[var(--gold)] text-[var(--gold)]" />
            <span className="font-medium">Pakistan&apos;s #1 Luxury Salon · 4.9/5</span>
          </div>
        </motion.div>

        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="mb-5 flex items-center justify-center gap-3"
        >
          <span className="h-px w-10 bg-[var(--gold)]/60" />
          <span className="font-serif-lux text-sm md:text-base tracking-[0.4em] text-[var(--gold)] uppercase">
            Est. 2014 · Lahore
          </span>
          <span className="h-px w-10 bg-[var(--gold)]/60" />
        </motion.div>

        {/* Headline — reduced size for premium feel */}
        <motion.h1
          initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] text-white max-w-4xl"
        >
          {settings.name}
          <span className="block text-gradient-gold italic mt-2">
            {settings.tagline || "Where Beauty Meets Intelligence"}
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
          className="mt-6 max-w-xl font-serif-lux text-base md:text-lg text-white/80 leading-relaxed"
        >
          {settings.name} is your premium AI-powered beauty studio. {settings.tagline || "Bridal artistry, hair transformations & next-gen skincare — crafted just for you."}
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.55 }}
          className="mt-9 flex flex-col sm:flex-row gap-3 justify-center items-center"
        >
          {/* Primary — Book Appointment (internal booking form) */}
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => openBooking()}
            className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-8 py-4 text-sm font-semibold shadow-md"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:translate-x-full transition-transform duration-700" />
            <Calendar className="h-4 w-4 relative z-10" />
            <span className="relative z-10">Book Appointment</span>
          </motion.button>

          {/* Secondary — View Services (scrolls to services) */}
          <motion.a
            href="#services"
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById("services");
              if (el) window.scrollTo({ top: el.offsetTop - 90, behavior: "smooth" });
            }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="group inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-white/5 backdrop-blur-md text-white px-8 py-4 text-sm font-semibold hover:bg-white/10 hover:border-white/50 transition-all"
          >
            View Services
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </motion.a>
        </motion.div>

        {/* Trust row — compact */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.75 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/55"
        >
          <span>50,000+ Happy Clients</span>
          <span className="h-1 w-1 rounded-full bg-[var(--gold)]/60" />
          <span>12+ Master Artists</span>
          <span className="h-1 w-1 rounded-full bg-[var(--gold)]/60" />
          <span>100% Authentic Products</span>
        </motion.div>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
      >
        <span className="font-serif-lux text-[10px] tracking-[0.3em] text-white/45 uppercase">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--gold)]/40"
        >
          <ChevronDown className="h-3.5 w-3.5 text-[var(--gold)]" />
        </motion.div>
      </motion.div>

      {/* Bottom fade to white */}
      <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-white to-transparent" />
    </section>
  );
}
