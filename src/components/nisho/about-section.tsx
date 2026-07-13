"use client";

import { motion } from "framer-motion";
import { Sparkles, Award, Heart, Shield, ArrowRight } from "lucide-react";
import { Reveal } from "./reveal";
import { useUI } from "@/lib/ui-store";
import { useSettings } from "@/lib/settings-store";

const STATS = [
  { value: "11+", label: "Years of Excellence" },
  { value: "50K+", label: "Happy Clients" },
  { value: "12+", label: "Master Artists" },
  { value: "4.9", label: "Average Rating" },
];

const VALUES = [
  { icon: Award, title: "Award-Winning", desc: "Best Luxury Salon Lahore 2024 — recognized for excellence in bridal artistry." },
  { icon: Heart, title: "Personalized Care", desc: "Every visit is tailored to you — your skin, your style, your story." },
  { icon: Shield, title: "Hygiene Certified", desc: "Sterilized tools, single-use applicators, hospital-grade sanitation." },
  { icon: Sparkles, title: "AI-Powered", desc: "Pakistan's first salon with AI beauty consultation + smart recommendations." },
];

export function AboutSection() {
  const { openBooking } = useUI();
  const settings = useSettings((s) => s.settings);

  return (
    <section id="about" className="relative py-20 md:py-28 bg-[var(--cream)] overflow-hidden">
      <div className="pointer-events-none absolute top-20 right-10 h-72 w-72 rounded-full bg-[var(--gold)]/8 blur-3xl" />
      <div className="pointer-events-none absolute bottom-20 left-10 h-72 w-72 rounded-full bg-black/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — image collage */}
          <Reveal>
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="aspect-[3/4] rounded-3xl overflow-hidden shadow-luxury">
                    <img
                      src="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=500&h=650&fit=crop&q=80"
                      alt="Salon styling chair"
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="aspect-square rounded-3xl overflow-hidden shadow-luxury">
                    <img
                      src="https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=500&h=500&fit=crop&q=80"
                      alt="Makeup artist at work"
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="space-y-4 mt-8">
                  <div className="aspect-square rounded-3xl overflow-hidden shadow-luxury">
                    <img
                      src="https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=500&h=500&fit=crop&q=80"
                      alt="Nail art detail"
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="aspect-[3/4] rounded-3xl overflow-hidden shadow-luxury">
                    <img
                      src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=500&h=650&fit=crop&q=80"
                      alt="Luxury salon product"
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
              {/* Floating badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, type: "spring" }}
                className="absolute -bottom-6 left-1/2 -translate-x-1/2 rounded-2xl bg-white border border-[var(--gold)]/30 shadow-deep px-6 py-3 text-center"
              >
                <div className="font-display text-2xl font-bold text-gradient-gold">11+</div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--deep-plum)]/60">Years of Trust</div>
              </motion.div>
            </div>
          </Reveal>

          {/* Right — content */}
          <div>
            <Reveal>
              <div className="section-divider mb-5 justify-start">
                <span className="section-divider-dot" />
              </div>
              <span className="font-serif-lux italic text-sm tracking-[0.3em] text-[var(--gold)] uppercase">
                About {settings.name}
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-bold mt-2 text-[var(--deep-plum)] leading-tight">
                {settings.tagline || "Where Artistry Meets"} <span className="text-gradient-gold italic">Intelligence</span>
              </h2>
            </Reveal>

            <Reveal delay={100}>
              <p className="mt-5 text-[var(--deep-plum)]/75 text-base md:text-lg leading-relaxed">
                Founded in 2014 by Nisho Khan, our salon began as a single-chair studio with a simple mission: to make every woman feel like the most beautiful version of herself. Today, we&apos;re Pakistan&apos;s first AI-powered luxury beauty studio — but our mission hasn&apos;t changed.
              </p>
            </Reveal>

            <Reveal delay={150}>
              <p className="mt-3 text-[var(--deep-plum)]/70 text-sm md:text-base leading-relaxed">
                Every treatment blends time-honored techniques with cutting-edge technology. Our master artists trained in London, Dubai, and Paris. Our AI consultation analyzes your features and preferences to recommend the perfect service. Our products are authentic, premium, and cruelty-free.
              </p>
            </Reveal>

            {/* Values grid */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {VALUES.map((v, i) => {
                const Icon = v.icon;
                return (
                  <Reveal key={v.title} delay={200 + i * 80}>
                    <div className="flex items-start gap-3 rounded-2xl bg-white border border-[var(--soft-pink)] p-4 hover:border-[var(--gold)]/40 hover:shadow-md transition-all">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--gold)]/12">
                        <Icon className="h-5 w-5 text-[var(--gold)]" />
                      </div>
                      <div>
                        <div className="font-display text-sm font-bold text-[var(--deep-plum)]">{v.title}</div>
                        <div className="text-xs text-[var(--deep-plum)]/65 mt-0.5 leading-relaxed">{v.desc}</div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            {/* Stats row */}
            <Reveal delay={400}>
              <div className="mt-8 grid grid-cols-4 gap-3 rounded-2xl bg-[var(--deep-plum)] p-5">
                {STATS.map((s) => (
                  <div key={s.label} className="text-center">
                    <div className="font-display text-xl md:text-2xl font-bold text-gradient-gold">{s.value}</div>
                    <div className="text-[10px] text-white/60 mt-0.5 leading-tight">{s.label}</div>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* CTA */}
            <Reveal delay={500}>
              <button
                onClick={() => openBooking()}
                className="mt-7 group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-7 py-3.5 text-sm font-semibold shadow-md hover:scale-105 transition-transform"
              >
                Book Your Visit
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
