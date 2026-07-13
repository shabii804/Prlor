"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Heart, MessageCircle, Share2, Volume2, VolumeX, X } from "lucide-react";
import { videoGallery } from "@/lib/salon-data";
import { Reveal } from "./reveal";

export function VideoGallerySection() {
  const [active, setActive] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);
  const [liked, setLiked] = useState<Set<string>>(new Set());

  const toggleLike = (id: string) => {
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section className="relative py-20 md:py-28 bg-gradient-to-b from-white to-[var(--cream)] overflow-hidden">
      <div className="pointer-events-none absolute top-20 right-10 h-72 w-72 rounded-full bg-[var(--soft-pink)]/30 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="text-center mb-14">
          <span className="font-serif-lux italic text-sm tracking-[0.3em] text-[var(--rose-gold)] uppercase">
            TikTok · Instagram Reels
          </span>
          <h2 className="font-display text-4xl md:text-6xl font-bold mt-2 text-[var(--deep-plum)]">
            Video <span className="text-gradient-gold">Gallery</span>
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-[var(--deep-plum)]/70 text-base md:text-lg leading-relaxed">
            Behind-the-scenes, quick tutorials, and stunning reveals from our salon.
          </p>
        </Reveal>

        {/* Mobile horizontal scroll / desktop grid */}
        <div className="flex gap-4 overflow-x-auto md:grid md:grid-cols-3 lg:grid-cols-5 pb-4 no-scrollbar">
          {videoGallery.map((v, i) => (
            <Reveal key={v.id} delay={i * 80} className="shrink-0 md:shrink">
              <motion.div
                whileHover={{ scale: 1.03 }}
                onClick={() => setActive(v.id)}
                className="relative w-[200px] md:w-full aspect-[9/16] rounded-2xl overflow-hidden cursor-pointer bg-black shadow-deep group"
              >
                <img
                  src={v.thumb}
                  alt={v.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40" />

                {/* Play icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/40 group-hover:bg-white/30 transition-colors">
                    <Play className="h-6 w-6 text-white fill-white ml-0.5" />
                  </div>
                </div>

                {/* Duration */}
                <span className="absolute top-3 right-3 rounded-md bg-black/60 backdrop-blur-sm px-2 py-0.5 text-[10px] font-mono text-white">
                  {v.duration}
                </span>

                {/* Caption */}
                <div className="absolute bottom-0 inset-x-0 p-3">
                  <div className="text-sm font-semibold text-white line-clamp-2">{v.title}</div>
                  <div className="text-[11px] text-white/70 mt-1">{v.views} views</div>
                </div>

                {/* Right action rail (TikTok style) */}
                <div className="absolute right-2 bottom-16 flex flex-col gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLike(v.id);
                    }}
                    aria-label="Like"
                    className="flex flex-col items-center"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-md">
                      <Heart className={`h-4 w-4 ${liked.has(v.id) ? "fill-rose-500 text-rose-500" : "text-white"}`} />
                    </span>
                    <span className="text-[10px] text-white mt-0.5">12K</span>
                  </button>
                  <button
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Comment"
                    className="flex flex-col items-center"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-md">
                      <MessageCircle className="h-4 w-4 text-white" />
                    </span>
                    <span className="text-[10px] text-white mt-0.5">432</span>
                  </button>
                  <button
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Share"
                    className="flex flex-col items-center"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-md">
                      <Share2 className="h-4 w-4 text-white" />
                    </span>
                    <span className="text-[10px] text-white mt-0.5">892</span>
                  </button>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Fullscreen video modal (uses image with play overlay since no real video file) */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            className="fixed inset-0 z-[80] bg-black/95 flex items-center justify-center p-4"
          >
            <button
              onClick={() => setActive(null)}
              aria-label="Close"
              className="absolute top-6 right-6 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-6 w-6" />
            </button>

            {/* Mute toggle */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setMuted((m) => !m);
              }}
              aria-label="Toggle mute"
              className="absolute top-6 left-6 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>

            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm aspect-[9/16] rounded-2xl overflow-hidden bg-black"
            >
              {(() => {
                const v = videoGallery.find((x) => x.id === active)!;
                return (
                  <>
                    <img src={v.thumb} alt={v.title} className="absolute inset-0 h-full w-full object-cover" />
                    {/* Simulated autoplay indicator */}
                    <div className="absolute top-4 left-4 flex items-center gap-1.5 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                      <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                      LIVE PREVIEW
                    </div>
                    <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/90 to-transparent">
                      <h3 className="font-display text-lg font-bold text-white">{v.title}</h3>
                      <p className="text-xs text-white/70 mt-1">{v.views} views · {v.duration}</p>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
