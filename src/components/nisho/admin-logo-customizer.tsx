"use client";

import { useState } from "react";
import { Save, RotateCcw, Type, Palette, Eye } from "lucide-react";
import { useLogo, FONT_OPTIONS, COLOR_OPTIONS } from "@/lib/logo-store";
import { useToast } from "@/hooks/use-toast";

export function LogoCustomizer() {
  const style = useLogo((s) => s.style);
  const update = useLogo((s) => s.update);
  const reset = useLogo((s) => s.reset);
  const { toast } = useToast();
  const [saved, setSaved] = useState(false);

  const save = () => {
    // Already saved in store via update() calls — just show confirmation
    setSaved(true);
    toast({ title: "Logo saved ✓", description: "Your logo style has been updated across the website." });
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-cream">Logo Customization</h2>
          <p className="text-sm text-cream/60">Change logo text, font, color, and style — updates instantly</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { reset(); toast({ title: "Reset to defaults" }); }}
            className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 text-cream/70 px-4 py-2 text-sm hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            onClick={save}
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-5 py-2 text-sm font-semibold shadow-md hover:scale-105 transition-transform"
          >
            <Save className="h-4 w-4" /> {saved ? "Saved!" : "Save"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Live Preview */}
        <div className="rounded-2xl bg-[#0a0a0a] border border-white/10 p-8 flex flex-col items-center justify-center gap-3">
          <span className="text-xs text-cream/50 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Eye className="h-3 w-3" /> Live Preview
          </span>
          {/* Dark bg preview (navbar) */}
          <div className="rounded-xl bg-[#0a0a0a] border border-white/10 px-8 py-4 text-center">
            <div
              style={{
                fontFamily: style.fontFamily,
                color: style.color,
                fontSize: style.fontSize,
                letterSpacing: style.letterSpacing,
                fontStyle: style.italic ? "italic" : "normal",
              }}
              className="font-bold"
            >
              {style.text}
            </div>
            <div className="font-serif-lux text-[10px] tracking-[0.4em] text-white/55 mt-0.5">
              {style.subtitle}
            </div>
          </div>
          {/* Light bg preview (footer) */}
          <div className="rounded-xl bg-white border border-[var(--soft-pink)] px-8 py-4 text-center">
            <div
              style={{
                fontFamily: style.fontFamily,
                color: style.color,
                fontSize: style.fontSize,
                letterSpacing: style.letterSpacing,
                fontStyle: style.italic ? "italic" : "normal",
              }}
              className="font-bold"
            >
              {style.text}
            </div>
            <div className="font-serif-lux text-[10px] tracking-[0.4em] text-[var(--deep-plum)]/55 mt-0.5">
              {style.subtitle}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="rounded-2xl bg-[#241521] border border-white/10 p-5 space-y-4">
          {/* Text */}
          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Logo Text</label>
            <input
              value={style.text}
              onChange={(e) => update({ text: e.target.value })}
              placeholder="NISHO'S"
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
            />
          </div>

          {/* Subtitle */}
          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Subtitle</label>
            <input
              value={style.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
              placeholder="S A L O N  ·  A I"
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
            />
          </div>

          {/* Font Family */}
          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider flex items-center gap-1">
              <Type className="h-3 w-3" /> Font Family
            </label>
            <select
              value={style.fontFamily}
              onChange={(e) => update({ fontFamily: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
            >
              {FONT_OPTIONS.map((f) => <option key={f.value} value={f.value} className="bg-[#241521]">{f.label}</option>)}
            </select>
          </div>

          {/* Color */}
          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider flex items-center gap-1">
              <Palette className="h-3 w-3" /> Text Color
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => update({ color: c.value })}
                  className={`h-8 w-8 rounded-full border-2 transition-all ${style.color === c.value ? "border-white scale-110" : "border-white/20"}`}
                  style={{ backgroundColor: c.value }}
                  title={c.label}
                />
              ))}
            </div>
            <input
              type="color"
              value={style.color}
              onChange={(e) => update({ color: e.target.value })}
              className="h-9 w-full rounded-lg bg-white/5 border border-white/10 cursor-pointer"
            />
          </div>

          {/* Font Size */}
          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Font Size: {style.fontSize}</label>
            <input
              type="range"
              min="1rem" max="3.5rem" step="0.125rem"
              value={style.fontSize}
              onChange={(e) => update({ fontSize: e.target.value })}
              className="w-full accent-[var(--gold)]"
            />
          </div>

          {/* Letter Spacing */}
          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Letter Spacing: {style.letterSpacing}</label>
            <input
              type="range"
              min="-0.05em" max="0.3em" step="0.01em"
              value={style.letterSpacing}
              onChange={(e) => update({ letterSpacing: e.target.value })}
              className="w-full accent-[var(--gold)]"
            />
          </div>

          {/* Italic toggle */}
          <button
            onClick={() => update({ italic: !style.italic })}
            className={`w-full rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${style.italic ? "bg-[var(--gold)]/20 border-[var(--gold)] text-[var(--gold)]" : "bg-white/5 border-white/10 text-cream/70"}`}
          >
            {style.italic ? "✓ Italic" : "Regular (not italic)"}
          </button>
        </div>
      </div>
    </div>
  );
}
