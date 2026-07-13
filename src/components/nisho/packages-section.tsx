"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Check, Crown, Sparkles, Clock, Star } from "lucide-react";
import { usePackages } from "@/lib/packages-store";
import { useUI } from "@/lib/ui-store";
import { Reveal } from "./reveal";

export function PackagesSection() {
  const { openDetail } = useUI();
  const allPackages = usePackages((s) => s.packages);
  const packages = useMemo(
    () => [...allPackages].filter((p) => p.visible).sort((a, b) => a.order - b.order),
    [allPackages]
  );

  return (
    <section id="packages" className="relative py-20 md:py-28 bg-gradient-to-b from-[var(--cream)] to-white overflow-hidden">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[var(--rose-gold)]/12 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[var(--gold)]/12 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="text-center mb-14">
          <span className="font-serif-lux italic text-sm tracking-[0.3em] text-[var(--rose-gold)] uppercase">
            Curated Experiences
          </span>
          <h2 className="font-display text-4xl md:text-6xl font-bold mt-2 text-[var(--deep-plum)]">
            Premium <span className="text-gradient-gold">Packages</span>
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-[var(--deep-plum)]/70 text-base md:text-lg leading-relaxed">
            Save up to 25% with our thoughtfully crafted packages — designed for every occasion,
            from weddings to monthly maintenance.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.length === 0 ? (
            <div className="col-span-full text-center py-16 text-[var(--deep-plum)]/50 text-sm">
              No packages available at the moment. Please check back soon.
            </div>
          ) : packages.map((pkg, i) => (
            <Reveal key={pkg.id} delay={i * 80}>
              <motion.article
                whileHover={{ y: -8 }}
                transition={{ type: "spring", stiffness: 200 }}
                onClick={() => openDetail(pkg.id)}
                className={`group relative h-full rounded-3xl overflow-hidden cursor-pointer bg-white border ${
                  pkg.popular
                    ? "border-[var(--gold)] shadow-gold-glow"
                    : "border-[var(--gold)]/20 shadow-luxury hover:shadow-gold-glow"
                } transition-shadow`}
              >
                {/* Image header */}
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    className="absolute inset-0 h-full w-full object-cover group-hover:scale-110 transition-transform duration-700"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                    {pkg.createdAt && new Date(pkg.createdAt).getTime() > Date.now() - 86400000 * 7 && (
                      <span className="flex items-center gap-1 rounded-full bg-green-500/95 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold text-white shadow-md animate-pulse">
                        <Sparkles className="h-3 w-3" /> NEW
                      </span>
                    )}
                    {pkg.badge && (
                      <div className="flex items-center gap-1 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
                        {pkg.popular && <Crown className="h-3 w-3" />}
                        {pkg.badge}
                      </div>
                    )}
                  </div>

                  {/* Title over image */}
                  <div className="absolute bottom-0 inset-x-0 p-5">
                    <h3 className="font-display text-2xl font-bold text-white leading-tight">{pkg.name}</h3>
                    <p className="font-serif-lux italic text-sm text-white/85 mt-1">{pkg.tagline}</p>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5">
                  {/* Price row */}
                  <div className="flex items-end justify-between mb-3">
                    <div>
                      {pkg.originalPrice && (
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm text-[var(--deep-plum)]/40 line-through">
                            Rs {pkg.originalPrice.toLocaleString()}
                          </span>
                          <span className="rounded-full bg-rose-500/15 px-1.5 py-0.5 text-[9px] font-bold text-rose-600">
                            {Math.round((1 - pkg.price / pkg.originalPrice) * 100)}% OFF
                          </span>
                        </div>
                      )}
                      <span className="font-display text-3xl font-bold text-gradient-gold">
                        Rs {pkg.price.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[var(--deep-plum)]/60">
                      <Clock className="h-3.5 w-3.5" /> {pkg.duration}
                    </div>
                  </div>

                  {/* Features */}
                  <ul className="space-y-2 mb-4">
                    {pkg.features.slice(0, 5).map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-[var(--deep-plum)]/80">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--gold)]/15">
                          <Check className="h-3 w-3 text-[var(--gold)]" />
                        </span>
                        {f}
                      </li>
                    ))}
                    {pkg.features.length > 5 && (
                      <li className="text-xs text-[var(--rose-gold)] pl-7 font-medium">
                        + {pkg.features.length - 5} more
                      </li>
                    )}
                  </ul>

                  {/* CTA */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openDetail(pkg.id);
                    }}
                    className={`w-full flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all ${
                      pkg.popular
                        ? "bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] text-white hover:scale-105 shadow-gold-glow"
                        : "bg-[var(--deep-plum)] text-cream hover:bg-[var(--rose-gold)]"
                    }`}
                  >
                    <Sparkles className="h-4 w-4" /> View Package
                  </button>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>

        {/* Trust strip */}
        <Reveal className="mt-14" delay={200}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 rounded-3xl bg-[var(--cream)] border border-[var(--gold)]/20 p-6 md:p-8">
            {[
              { icon: "🎁", title: "Bundle & Save", sub: "Up to 25% off packages" },
              { icon: "💝", title: "Gift Cards Available", sub: "Perfect for any occasion" },
              { icon: "🔄", title: "Easy Reschedule", sub: "Free up to 4 hours before" },
              { icon: "⭐", title: "Loyalty Points", sub: "Earn on every booking" },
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
