"use client";

import { useRef, useState } from "react";
import { Upload, Link2, X, Image as ImageIcon } from "lucide-react";

export function ImageUploader({
  value, onChange, label = "Image", aspect = "4/3", maxFileSize = 2,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  aspect?: string;
  maxFileSize?: number;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"upload" | "url">("upload");
  const [error, setError] = useState("");
  const [urlInput, setUrlInput] = useState("");

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) { setError("Please select an image file"); return; }
    if (file.size > maxFileSize * 1024 * 1024) { setError(`Image too large. Max ${maxFileSize}MB.`); return; }
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string);
    reader.onerror = () => setError("Failed to read file");
    reader.readAsDataURL(file);
  };

  const aspectClass = aspect === "1/1" ? "aspect-square" : aspect === "3/2" ? "aspect-[3/2]" : aspect === "16/10" ? "aspect-[16/10]" : aspect === "16/9" ? "aspect-[16/9]" : "aspect-[4/3]";

  return (
    <div>
      {label && <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">{label}</label>}
      <div className={`relative ${aspectClass} rounded-xl overflow-hidden bg-white/5 border border-white/10 mb-2`}>
        {value ? (
          <>
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
            <button onClick={() => { onChange(""); setUrlInput(""); }} aria-label="Remove" className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-rose-500/80">
              <X className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center text-cream/30">
            <ImageIcon className="h-8 w-8 mb-1" />
            <span className="text-xs">No image</span>
          </div>
        )}
      </div>
      <div className="flex gap-1 mb-2">
        <button type="button" onClick={() => setMode("upload")} className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${mode === "upload" ? "bg-[var(--gold)]/20 text-[var(--gold)] border border-[var(--gold)]/30" : "bg-white/5 border border-white/10 text-cream/60"}`}>
          <Upload className="h-3 w-3" /> Upload
        </button>
        <button type="button" onClick={() => setMode("url")} className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${mode === "url" ? "bg-[var(--gold)]/20 text-[var(--gold)] border border-[var(--gold)]/30" : "bg-white/5 border border-white/10 text-cream/60"}`}>
          <Link2 className="h-3 w-3" /> URL
        </button>
      </div>
      {mode === "upload" ? (
        <div onClick={() => fileRef.current?.click()} className="cursor-pointer rounded-lg border border-dashed border-white/15 hover:border-[var(--gold)]/50 hover:bg-white/5 transition-all px-3 py-3 text-center">
          <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
          <Upload className="h-4 w-4 mx-auto mb-1 text-cream/50" />
          <p className="text-xs text-cream/60"><span className="text-[var(--gold)] font-medium">Click to upload</span></p>
          <p className="text-[10px] text-cream/40 mt-0.5">JPG, PNG, WebP · max {maxFileSize}MB</p>
        </div>
      ) : (
        <div className="flex gap-2">
          <input value={urlInput} onChange={(e) => setUrlInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (urlInput.trim()) { onChange(urlInput.trim()); setError(""); } } }} placeholder="https://..." className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-cream placeholder:text-cream/40 outline-none focus:border-[var(--gold)]/50" />
          <button type="button" onClick={() => { if (urlInput.trim()) { onChange(urlInput.trim()); setError(""); } }} className="rounded-lg bg-[var(--gold)]/20 px-3 py-2 text-xs font-medium text-[var(--gold)] hover:bg-[var(--gold)]/30">Apply</button>
        </div>
      )}
      {error && <p className="mt-1.5 text-[11px] text-rose-400">{error}</p>}
    </div>
  );
}
