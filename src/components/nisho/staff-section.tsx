"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Star, Clock, Briefcase, Calendar } from "lucide-react";
import { useStaff } from "@/lib/staff-store";
import { useUI } from "@/lib/ui-store";
import { Reveal } from "./reveal";

const AVAILABILITY_STYLES: Record<string, string> = {
  Available: "bg-green-500/15 text-green-700 border-green-500/30",
  Busy: "bg-amber-500/15 text-amber-700 border-amber-500/30",
  Off: "bg-rose-500/15 text-rose-700 border-rose-500/30",
};

export function StaffSection() {
  const { openBooking } = useUI();
  const allStaff = useStaff((s) => s.staff);
  const staff = useMemo(
    () => [...allStaff].filter((s) => s.visible).sort((a, b) => a.order - b.order),
    [allStaff]
  );
  const bookWithArtist = (artistId: string) => () =>
    openBooking({ staffId: artistId });

  return (
    <section id="artists" className="relative py-20 md:py-28 bg-gradient-to-b from-white via-[var(--cream)] to-white overflow-hidden">
      {/* Decorative */}
      <div className="pointer-events-none absolute top-20 right-10 h-72 w-72 rounded-full bg-[var(--soft-pink)]/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-20 left-10 h-72 w-72 rounded-full bg-[var(--gold)]/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="text-center mb-14">
          <span className="font-serif-lux italic text-sm tracking-[0.3em] text-[var(--rose-gold)] uppercase">
            Meet Our Maestros
          </span>
          <h2 className="font-display text-4xl md:text-6xl font-bold mt-2 text-[var(--deep-plum)]">
            The Artists Behind <span className="text-gradient-gold">the Magic</span>
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-[var(--deep-plum)]/70 text-base md:text-lg leading-relaxed">
            Hand-picked, internationally trained, and obsessed with perfection.
            Book with your preferred artist for a personalized experience.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {staff.length === 0 ? (
            <div className="col-span-full text-center py-16 text-[var(--deep-plum)]/50 text-sm">
              No artists to display right now. Please check back soon.
            </div>
          ) : staff.map((artist, i) => (
            <Reveal key={artist.id} delay={i * 80}>
              <motion.div
                whileHover={{ y: -8 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="group relative rounded-3xl overflow-hidden bg-white border border-[var(--gold)]/20 hover:border-[var(--gold)]/50 shadow-luxury hover:shadow-gold-glow transition-all"
              >
                {/* Photo */}
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img
                    src={artist.image}
                    alt={artist.name}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {/* Soft gradient overlay only at bottom for text contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--deep-plum)]/85 via-[var(--deep-plum)]/20 to-transparent" />

                  {/* Availability badge */}
                  <div className="absolute top-4 right-4">
                    <span className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md ${AVAILABILITY_STYLES[artist.availability]}`}>
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {artist.availability}
                    </span>
                  </div>

                  {/* Name + role over photo */}
                  <div className="absolute bottom-0 inset-x-0 p-5">
                    <h3 className="font-display text-2xl font-bold text-white">
                      {artist.name}
                    </h3>
                    <p className="text-sm text-[var(--gold)] font-serif-lux italic">
                      {artist.role}
                    </p>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5 space-y-4">
                  {/* Rating + Experience */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Star className="h-4 w-4 fill-[var(--gold)] text-[var(--gold)]" />
                      <span className="font-semibold text-[var(--deep-plum)]">{artist.rating}</span>
                      <span className="text-xs text-[var(--deep-plum)]/50">({artist.reviews})</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[var(--deep-plum)]/60">
                      <Briefcase className="h-3.5 w-3.5" />
                      {artist.experience} yrs
                    </div>
                  </div>

                  {/* Specializations */}
                  <div className="flex flex-wrap gap-1.5">
                    {artist.specialization.map((spec) => (
                      <span
                        key={spec}
                        className="rounded-full bg-[var(--gold)]/10 border border-[var(--gold)]/20 px-2.5 py-0.5 text-[10px] font-medium text-[var(--gold)]"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>

                  {/* Working hours */}
                  <div className="flex items-center gap-2 text-xs text-[var(--deep-plum)]/60 pt-2 border-t border-[var(--gold)]/10">
                    <Clock className="h-3.5 w-3.5" />
                    {artist.workingHours}
                  </div>

                  {/* CTA */}
                  <button
                    onClick={bookWithArtist(artist.id)}
                    disabled={artist.availability === "Off"}
                    className={`w-full flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold transition-all ${
                      artist.availability === "Off"
                        ? "bg-[var(--cream)] text-[var(--deep-plum)]/40 cursor-not-allowed"
                        : "bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] text-white hover:scale-105 shadow-gold-glow"
                    }`}
                  >
                    {artist.availability === "Off" ? (
                      "On Vacation Today"
                    ) : (
                      <>
                        <Calendar className="h-4 w-4" />
                        Book with {artist.name.split(" ")[0]}
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>

        {/* Trust strip */}
        <Reveal className="mt-16" delay={200}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 rounded-3xl bg-[var(--cream)] border border-[var(--gold)]/20 p-6 md:p-8">
            {[
              { icon: "🏆", title: "Award-Winning", sub: "Best Salon Lahore 2024" },
              { icon: "🌍", title: "Internationally Trained", sub: "London · Dubai · Paris" },
              { icon: "💊", title: "Authentic Products", sub: "MAC · Kérastase · Dermalogica" },
              { icon: "🛡️", title: "Hygiene Certified", sub: "Sterilized tools, single-use" },
            ].map((item) => (
              <div key={item.title} className="text-center">
                <div className="text-3xl mb-2">{item.icon}</div>
                <div className="font-display text-base font-semibold text-[var(--deep-plum)]">{item.title}</div>
                <div className="text-xs text-[var(--deep-plum)]/60 mt-1">{item.sub}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
