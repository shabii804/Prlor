"use client";

import { useRef, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { MoveHorizontal, Sparkles } from "lucide-react";
import { useBeforeAfter } from "@/lib/before-after-store";
import { Reveal } from "./reveal";

function ComparisonSlider({
  before,
  after,
  title,
  description,
}: {
  before: string;
  after: string;
  title: string;
  description: string;
}) {
  const [pos, setPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const update = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, p)));
  }, []);

  return (
    <div className="relative rounded-3xl overflow-hidden shadow-deep border border-[var(--gold)]/20 group">
      <div
        ref={containerRef}
        className="relative aspect-[3/2] select-none cursor-ew-resize"
        onMouseDown={(e) => {
          dragging.current = true;
          update(e.clientX);
        }}
        onMouseMove={(e) => {
          if (dragging.current) update(e.clientX);
        }}
        onMouseUp={() => (dragging.current = false)}
        onMouseLeave={() => (dragging.current = false)}
        onTouchStart={(e) => update(e.touches[0].clientX)}
        onTouchMove={(e) => update(e.touches[0].clientX)}
      >
        {/* After image (full) */}
        <img src={after} alt="After" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        <div className="absolute top-4 right-4 rounded-full bg-green-500/90 px-3 py-1 text-xs font-bold text-white">
          AFTER ✨
        </div>

        {/* Before image (clipped) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ width: `${pos}%` }}
        >
          <img
            src={before}
            alt="Before"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ width: `${(100 / pos) * 100}%`, maxWidth: "none" }}
            draggable={false}
          />
          <div className="absolute top-4 left-4 rounded-full bg-rose-900/90 px-3 py-1 text-xs font-bold text-white">
            BEFORE
          </div>
        </div>

        {/* Slider handle */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-gradient-to-b from-[var(--gold)] via-white to-[var(--gold)] shadow-gold-glow"
          style={{ left: `${pos}%`, transform: "translateX(-50%)" }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-deep border-2 border-[var(--gold)]">
            <MoveHorizontal className="h-5 w-5 text-[var(--rose-gold)]" />
          </div>
        </div>
      </div>

      {/* Caption */}
      <div className="p-5 bg-white">
        <h3 className="font-display text-xl font-bold text-[var(--deep-plum)]">{title}</h3>
        <p className="text-sm text-[var(--deep-plum)]/60 mt-1">{description}</p>
      </div>
    </div>
  );
}

export function BeforeAfterSection() {
  const items = useBeforeAfter((s) => s.items);
  const beforeAfterImages = useMemo(
    () =>
      [...items]
        .filter((i) => i.visible)
        .sort((a, b) => a.order - b.order)
        .map((i) => ({
          id: i.id,
          title: i.title,
          description: i.description,
          before: i.beforeImage,
          after: i.afterImage,
        })),
    [items]
  );

  return (
    <section id="transformation" className="relative py-20 md:py-32 bg-marble overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="text-center mb-14">
          <span className="font-serif-lux italic text-sm tracking-[0.3em] text-[var(--rose-gold)] uppercase">
            Real Transformations
          </span>
          <h2 className="font-display text-4xl md:text-6xl font-bold mt-2 text-[var(--deep-plum)]">
            Before <span className="text-gradient-gold">&amp;</span> After
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-[var(--deep-plum)]/70 text-base md:text-lg">
            Drag the slider to witness stunning real-life transformations by our master artists.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {beforeAfterImages.length === 0 ? (
            <div className="col-span-full text-center py-16 text-[var(--deep-plum)]/50 text-sm">
              No transformations to display yet. Please check back soon.
            </div>
          ) : beforeAfterImages.map((item, i) => (
            <Reveal key={item.id} delay={i * 120}>
              <ComparisonSlider
                before={item.before}
                after={item.after}
                title={item.title}
                description={item.description}
              />
            </Reveal>
          ))}
        </div>

        {/* Hint */}
        <Reveal className="text-center mt-10" delay={300}>
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--gold)]/10 border border-[var(--gold)]/20 px-4 py-2 text-sm text-[var(--rose-gold)]">
            <Sparkles className="h-4 w-4" />
            Drag the slider to reveal the transformation
          </div>
        </Reveal>
      </div>
    </section>
  );
}
