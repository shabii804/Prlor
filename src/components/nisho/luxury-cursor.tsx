"use client";

import { useEffect, useState } from "react";

/** Custom luxury cursor with a small dot + outer ring */
export function LuxuryCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [ringPos, setRingPos] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);
  const [clicking, setClicking] = useState(false);

  useEffect(() => {
    const isTouchDevice =
      typeof window === "undefined" ||
      window.matchMedia("(pointer: coarse)").matches ||
      navigator.maxTouchPoints > 0;

    if (isTouchDevice) {
      return;
    }

    let rafId: number;
    let mx = -100,
      my = -100;
    let rx = -100,
      ry = -100;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      setPos({ x: mx, y: my });

      const target = e.target as HTMLElement;
      const interactive = target.closest(
        'a, button, input, textarea, select, [role="button"], [data-cursor="hover"]'
      );
      setHovering(!!interactive);
    };

    const onDown = () => setClicking(true);
    const onUp = () => setClicking(false);

    const loop = () => {
      // Smooth lerp for outer ring
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      setRingPos({ x: rx, y: ry });
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Center dot */}
      <div
        className="luxury-cursor"
        style={{
          left: pos.x,
          top: pos.y,
          width: clicking ? 6 : 8,
          height: clicking ? 6 : 8,
          background: hovering ? "var(--rose-gold)" : "var(--gold)",
          borderRadius: "50%",
          transform: "translate(-50%, -50%)",
        }}
      />
      {/* Outer ring */}
      <div
        className="luxury-cursor-ring"
        style={{
          left: ringPos.x,
          top: ringPos.y,
          width: hovering ? 56 : 36,
          height: hovering ? 56 : 36,
          transform: `translate(-50%, -50%) ${clicking ? "scale(0.8)" : "scale(1)"}`,
          borderColor: hovering ? "var(--rose-gold)" : "var(--gold)",
        }}
      />
    </>
  );
}
