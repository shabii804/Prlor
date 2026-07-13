"use client";

/** Floating decorative makeup brushes + sparkles in the hero */
export function FloatingBrushes() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Brush 1 — large lipstick, top-left */}
      <div
        className="absolute text-6xl md:text-8xl opacity-30 animate-float-slow"
        style={{ top: "18%", left: "8%", animationDelay: "0s" }}
      >
        💄
      </div>
      {/* Brush 2 — compact, top-right */}
      <div
        className="absolute text-5xl md:text-7xl opacity-25 animate-float"
        style={{ top: "25%", right: "10%", animationDelay: "1.2s" }}
      >
        🪞
      </div>
      {/* Brush 3 — sparkle */}
      <div
        className="absolute text-4xl md:text-6xl opacity-40 animate-float-slow"
        style={{ top: "60%", left: "12%", animationDelay: "2s" }}
      >
        ✨
      </div>
      {/* Brush 4 — perfume */}
      <div
        className="absolute text-5xl md:text-7xl opacity-25 animate-float"
        style={{ bottom: "20%", right: "8%", animationDelay: "0.6s" }}
      >
        🌸
      </div>
      {/* Brush 5 — diamond sparkle */}
      <div
        className="absolute text-3xl md:text-5xl opacity-30 animate-float-slow"
        style={{ top: "45%", right: "20%", animationDelay: "1.5s" }}
      >
        💎
      </div>
      {/* Brush 6 — nail polish */}
      <div
        className="absolute text-4xl md:text-6xl opacity-25 animate-float"
        style={{ bottom: "30%", left: "20%", animationDelay: "0.9s" }}
      >
        💅
      </div>
    </div>
  );
}
