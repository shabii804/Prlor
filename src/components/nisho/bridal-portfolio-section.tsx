"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Eye } from "lucide-react";
import { bridalGallery } from "@/lib/salon-data";
import { useUI } from "@/lib/ui-store";
import { Reveal } from "./reveal";

const CATEGORIES = ["All", "Mehndi", "Mayun", "Nikkah", "Baraat", "Walima", "Engagement"] as const;

export function BridalPortfolioSection() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("All");
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const { openDetail } = useUI();

  const filtered = useMemo(
    () => (cat === "All" ? bridalGallery : bridalGallery.filter((g) => g.category === cat)),
    [cat]
  );

  const toggleLike = (id: string) => {
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section id="bridal" className="relative py-20 md:py-32 bg-gradient-to-b from-[var(--cream)] to-marble overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="text-center mb-12">
          <span className="font-serif-lux italic text-sm tracking-[0.3em] text-[var(--rose-gold)] uppercase">
            Real Brides · Real Magic
          </span>
          <h2 className="font-display text-4xl md:text-6xl font-bold mt-2 text-[var(--deep-plum)]">
            Bridal <span className="text-gradient-gold">Portfolio</span>
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-[var(--deep-plum)]/70 text-base md:text-lg">
            From Mehndi to Walima — every look crafted to make you the most radiant version of yourself.
          </p>
        </Reveal>

        {/* Category tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                cat === c
                  ? "bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] text-white shadow-gold-glow"
                  : "bg-white/70 text-[var(--deep-plum)]/70 hover:bg-white border border-[var(--gold)]/20"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Masonry-style grid */}
        <motion.div layout className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          <AnimatePresence>
            {filtered.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
                className="break-inside-avoid group relative rounded-3xl overflow-hidden shadow-luxury"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full transition-transform duration-700 group-hover:scale-110"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a0e15]/90 via-[#1a0e15]/20 to-transparent opacity-70 group-hover:opacity-95 transition-opacity" />

                {/* Like button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLike(item.id);
                  }}
                  aria-label="Like"
                  className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur-md hover:bg-white/30 transition-colors"
                >
                  <Heart
                    className={`h-5 w-5 transition-all ${
                      liked.has(item.id) ? "fill-rose-500 text-rose-500 scale-110" : "text-white"
                    }`}
                  />
                </button>

                {/* Caption */}
                <div className="absolute bottom-0 inset-x-0 p-5 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                  <span className="inline-block rounded-full bg-[var(--gold)]/30 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--gold)] mb-2">
                    {item.category}
                  </span>
                  <h3 className="font-display text-xl font-bold text-white">{item.title}</h3>
                  {item.bride && (
                    <p className="text-xs text-cream/70 font-serif-lux italic">Bride: {item.bride}</p>
                  )}

                  {/* Hover CTA */}
                  <button
                    onClick={() => openDetail("s1")}
                    className="mt-3 flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-md px-4 py-2 text-xs font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Eye className="h-3.5 w-3.5" /> Get This Look
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* CTA */}
        <Reveal className="text-center mt-12" delay={200}>
          <button
            onClick={() => openDetail("p1")}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] text-white px-8 py-4 text-sm font-semibold shadow-gold-glow hover:scale-105 transition-transform"
          >
            Book Your Bridal Consultation
          </button>
        </Reveal>
      </div>
    </section>
  );
}
