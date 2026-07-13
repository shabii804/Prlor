"use client";

import { AnimatedNumber } from "./animated-number";
import { Reveal } from "./reveal";

const MARQUEE_ITEMS = [
  "Bridal Makeup",
  "Keratin Treatment",
  "Hydra Glow Facial",
  "Balayage",
  "Nail Art",
  "Mehndi",
  "Hair Spa",
  "Diamond Glow",
  "Party Glam",
  "Pre-Bridal Package",
];

const STATS = [
  { value: 50000, suffix: "+", label: "Happy Clients", icon: "💖" },
  { value: 12, suffix: "+", label: "Master Artists", icon: "🎨" },
  { value: 11, suffix: " yrs", label: "Of Excellence", icon: "🏆" },
  { value: 4.9, suffix: "/5", label: "Average Rating", decimals: 1, icon: "⭐" },
];

/** Infinite scrolling marquee with brand keywords */
export function Marquee() {
  return (
    <section className="relative py-8 md:py-12 bg-marble-dark overflow-hidden border-y border-[var(--gold)]/15">
      <div className="flex whitespace-nowrap animate-marquee">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center">
            {MARQUEE_ITEMS.map((item, i) => (
              <div key={`${dup}-${i}`} className="flex items-center">
                <span className="font-display text-3xl md:text-5xl text-cream/90 italic px-6">
                  {item}
                </span>
                <span className="text-2xl text-[var(--gold)]">✦</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

/** Animated stats row */
export function StatsSection() {
  return (
    <section className="relative py-16 md:py-24 bg-marble">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="text-center mb-12">
          <span className="font-serif-lux italic text-sm tracking-[0.3em] text-[var(--rose-gold)] uppercase">
            By the numbers
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold mt-2 text-[var(--deep-plum)]">
            A Legacy of <span className="text-gradient-gold">Beauty</span>
          </h2>
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {STATS.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 100}>
              <div className="group relative text-center p-6 md:p-8 rounded-3xl bg-white/70 backdrop-blur-sm border border-[var(--gold)]/15 shadow-luxury hover:shadow-gold-glow transition-shadow">
                <div className="text-3xl md:text-4xl mb-3">{stat.icon}</div>
                <div className="font-display text-3xl md:text-5xl font-bold text-gradient-gold">
                  <AnimatedNumber
                    value={stat.value}
                    suffix={stat.suffix}
                    decimals={stat.decimals || 0}
                  />
                </div>
                <div className="mt-2 text-sm md:text-base font-medium text-[var(--deep-plum)]/70">
                  {stat.label}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
