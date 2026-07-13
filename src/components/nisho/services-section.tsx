"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, TrendingUp, Crown, ArrowRight, Star, Calendar, Sparkles } from "lucide-react";
import { useServices } from "@/lib/services-store";
import { useUI } from "@/lib/ui-store";
import { Reveal } from "./reveal";

const CATEGORIES = ["All", "Bridal", "Hair", "Facial", "Makeup", "Nails", "Waxing", "Spa"] as const;
const SORT_OPTIONS = [
  { id: "popular", label: "Popularity" },
  { id: "price-low", label: "Price ↑" },
  { id: "price-high", label: "Price ↓" },
  { id: "duration", label: "Duration" },
] as const;

export function ServicesSection() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [sort, setSort] = useState<(typeof SORT_OPTIONS)[number]["id"]>("popular");
  const { openDetail, openBooking } = useUI();
  const allServices = useServices((s) => s.services);
  const services = useMemo(
    () => [...allServices].filter((s) => s.visible).sort((a, b) => a.order - b.order),
    [allServices]
  );

  const filtered = useMemo(() => {
    let list = category === "All" ? services : services.filter((s) => s.category === category);
    list = [...list];
    if (sort === "price-low") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-high") list.sort((a, b) => b.price - a.price);
    else if (sort === "duration") {
      const toMin = (d: string) => parseInt(d);
      list.sort((a, b) => toMin(a.duration) - toMin(b.duration));
    } else list.sort((a, b) => Number(!!b.trending) - Number(!!a.trending));
    return list;
  }, [services, category, sort]);

  return (
    <section id="services" className="relative py-20 md:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="text-center mb-12">
          <div className="section-divider mb-5">
            <span className="section-divider-dot" />
          </div>
          <span className="font-serif-lux italic text-sm tracking-[0.3em] text-[var(--gold)] uppercase">
            Our Signature Services
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold mt-2 text-[var(--deep-plum)]">
            Crafted for <span className="text-gradient-gold">Your Glow</span>
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-[var(--deep-plum)]/65 text-base leading-relaxed">
            Tap any service for full details — or hit Book Service to reserve instantly.
          </p>
        </Reveal>

        {/* Category filter pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                category === cat
                  ? "bg-[var(--deep-plum)] text-white shadow-md"
                  : "bg-[var(--cream)] text-[var(--deep-plum)]/70 hover:bg-[var(--soft-pink)] border border-[var(--soft-pink)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort options */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10 text-xs">
          <span className="text-[var(--deep-plum)]/50 mr-1">Sort by:</span>
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setSort(opt.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                sort === opt.id
                  ? "bg-[var(--gold)] text-white"
                  : "bg-[var(--cream)] text-[var(--deep-plum)]/60 hover:bg-[var(--soft-pink)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Services grid */}
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-16 text-[var(--deep-plum)]/50 text-sm"
            >
              No services available at the moment. Please check back soon.
            </motion.div>
          ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {filtered.map((service, i) => (
              <motion.div
                key={service.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
              >
                <article className="group relative h-full flex flex-col rounded-3xl bg-white border border-[var(--soft-pink)] shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_40px_rgba(201,169,97,0.12)] hover:border-[var(--gold)]/40 hover:-translate-y-1 transition-all overflow-hidden">
                  {/* Image */}
                  <div
                    onClick={() => openDetail(service.id)}
                    className="relative aspect-[4/3] overflow-hidden cursor-pointer"
                  >
                    <img
                      src={service.image}
                      alt={service.name}
                      className="absolute inset-0 h-full w-full object-cover group-hover:scale-110 transition-transform duration-700"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10" />

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                      {service.createdAt && new Date(service.createdAt).getTime() > Date.now() - 86400000 * 7 && (
                        <span className="flex items-center gap-1 rounded-full bg-green-500/95 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold text-white shadow-md animate-pulse">
                          <Sparkles className="h-3 w-3" /> NEW
                        </span>
                      )}
                      {service.trending && (
                        <span className="flex items-center gap-1 rounded-full bg-rose-500/95 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold text-white shadow-md">
                          <TrendingUp className="h-3 w-3" /> Trending
                        </span>
                      )}
                      {service.premium && (
                        <span className="flex items-center gap-1 rounded-full bg-[var(--gold)] px-2.5 py-1 text-[10px] font-bold text-white shadow-md">
                          <Crown className="h-3 w-3" /> Premium
                        </span>
                      )}
                    </div>

                    {/* Category chip */}
                    <span className="absolute top-3 right-3 rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-1 text-[10px] font-semibold text-[var(--deep-plum)] shadow-md">
                      {service.category}
                    </span>

                    {/* Duration overlay */}
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium text-[var(--deep-plum)] shadow-md">
                      <Clock className="h-3 w-3" />
                      {service.duration}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex-1 flex flex-col">
                    <h3
                      onClick={() => openDetail(service.id)}
                      className="font-display text-lg font-bold text-[var(--deep-plum)] mb-1.5 leading-snug cursor-pointer hover:text-[var(--gold)] transition-colors"
                    >
                      {service.name}
                    </h3>
                    <p className="text-xs text-[var(--deep-plum)]/60 mb-3 line-clamp-2 leading-relaxed">
                      {service.description}
                    </p>

                    {/* Rating */}
                    <div className="flex items-center gap-1.5 mb-3 text-xs text-[var(--deep-plum)]/55">
                      <Star className="h-3.5 w-3.5 fill-[var(--gold)] text-[var(--gold)]" />
                      <span className="font-medium text-[var(--deep-plum)]">4.9</span>
                      <span>(240+ reviews)</span>
                    </div>

                    {/* Price */}
                    <div className="mt-auto">
                      <div className="flex items-end justify-between pt-3 border-t border-[var(--soft-pink)] mb-3">
                        <div>
                          {service.originalPrice && (
                            <div className="text-[11px] text-[var(--deep-plum)]/40 line-through leading-none">
                              Rs {service.originalPrice.toLocaleString()}
                            </div>
                          )}
                          <div className="font-display text-xl font-bold text-gradient-gold leading-tight">
                            Rs {service.price.toLocaleString()}
                          </div>
                        </div>
                        <button
                          onClick={() => openDetail(service.id)}
                          className="text-[11px] font-medium text-[var(--deep-plum)]/60 hover:text-[var(--gold)] transition-colors flex items-center gap-1"
                        >
                          Details <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Book Service button — on EVERY card */}
                      <button
                        onClick={() => openBooking({ serviceId: service.id })}
                        className="group/btn relative w-full flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-4 py-2.5 text-xs font-semibold shadow-sm hover:shadow-md hover:scale-[1.02] transition-all"
                      >
                        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover/btn:translate-x-full transition-transform duration-700" />
                        <Calendar className="h-3.5 w-3.5 relative z-10" />
                        <span className="relative z-10">Book Service</span>
                      </button>
                    </div>
                  </div>
                </article>
              </motion.div>
            ))}
          </motion.div>
          )}
        </AnimatePresence>

        <Reveal className="text-center mt-12" delay={200}>
          <button
            onClick={() => openBooking()}
            className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[var(--deep-plum)] text-white px-8 py-4 text-sm font-semibold hover:scale-105 transition-transform shadow-md"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent group-hover:translate-x-full transition-transform duration-700" />
            <Calendar className="h-4 w-4 relative z-10" />
            <span className="relative z-10">Book Any Service</span>
            <ArrowRight className="h-4 w-4 relative z-10" />
          </button>
        </Reveal>
      </div>
    </section>
  );
}
