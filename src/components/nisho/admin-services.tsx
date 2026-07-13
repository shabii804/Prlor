"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Pencil, Trash2, Eye, EyeOff, X, Save, Star, Crown,
  ChevronLeft, ChevronRight, Upload, Link2,
} from "lucide-react";
import {
  useServices, SERVICE_CATEGORIES, type ManagedService,
} from "@/lib/services-store";
import { SortableList } from "./sortable-list";
import { ImageUploader } from "./image-uploader";

type EditState =
  | { mode: "idle" }
  | { mode: "new" }
  | { mode: "edit"; id: string };

const EMPTY_DRAFT: Omit<ManagedService, "id" | "order"> = {
  name: "",
  category: "Hair",
  duration: "",
  price: 0,
  originalPrice: undefined,
  description: "",
  longDescription: "",
  trending: false,
  premium: false,
  icon: "✨",
  image: "",
  included: [],
  visible: true,
  gallery: [],
  createdAt: new Date().toISOString(),
};

export function ServicesAdmin() {
  const services = useServices((s) => s.services);
  const addService = useServices((s) => s.addService);
  const updateService = useServices((s) => s.updateService);
  const removeService = useServices((s) => s.removeService);
  const toggleVisible = useServices((s) => s.toggleVisible);
  const reorder = useServices((s) => s.reorder);

  const [edit, setEdit] = useState<EditState>({ mode: "idle" });
  const [draft, setDraft] = useState<Omit<ManagedService, "id" | "order">>(EMPTY_DRAFT);
  const [includedInput, setIncludedInput] = useState("");

  const sorted = [...services].sort((a, b) => a.order - b.order);

  const openNew = () => {
    setDraft(EMPTY_DRAFT);
    setIncludedInput("");
    setEdit({ mode: "new" });
  };

  const openEdit = (s: ManagedService) => {
    const { id: _id, order: _order, ...rest } = s;
    void _id; void _order;
    setDraft(rest);
    setIncludedInput("");
    setEdit({ mode: "edit", id: s.id });
  };

  const closeModal = () => {
    setEdit({ mode: "idle" });
    setDraft(EMPTY_DRAFT);
    setIncludedInput("");
  };

  const handleSave = () => {
    if (!draft.name.trim()) return;
    const payload = { ...draft, price: Number(draft.price) || 0 };
    if (edit.mode === "new") {
      addService(payload);
    } else if (edit.mode === "edit") {
      updateService(edit.id, payload);
    }
    closeModal();
  };

  const addIncluded = () => {
    const v = includedInput.trim();
    if (!v) return;
    setDraft({ ...draft, included: [...draft.included, v] });
    setIncludedInput("");
  };

  const removeIncluded = (i: number) => {
    setDraft({ ...draft, included: draft.included.filter((_, idx) => idx !== i) });
  };

  const handleReorder = (items: ManagedService[]) => {
    reorder(items.map((i) => i.id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-cream">Services</h2>
          <p className="text-xs text-cream/60">{sorted.length} services · drag to reorder</p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] px-4 py-2 text-xs font-semibold text-white shadow-lg hover:opacity-90 transition-opacity"
        >
          <Plus className="h-3.5 w-3.5" /> Add Service
        </button>
      </div>

      <SortableList
        items={sorted}
        onReorder={handleReorder}
        renderItem={(s) => (
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:border-[var(--gold)]/30 transition-colors">
            <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-white/5">
              {s.image ? (
                <img src={s.image} alt={s.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-lg">{s.icon}</div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-semibold text-cream">{s.name}</h3>
                {s.trending && <Star className="h-3.5 w-3.5 text-[var(--gold)]" fill="currentColor" />}
                {s.premium && <Crown className="h-3.5 w-3.5 text-[var(--rose-gold)]" />}
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-cream/60">
                <span className="rounded-full bg-white/5 px-2 py-0.5">{s.category}</span>
                <span>{s.duration}</span>
                <span className="text-[var(--gold)] font-medium">Rs {s.price.toLocaleString()}</span>
                {s.originalPrice ? (
                  <span className="line-through opacity-50">Rs {s.originalPrice.toLocaleString()}</span>
                ) : null}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => toggleVisible(s.id)}
                aria-label={s.visible ? "Hide" : "Show"}
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  s.visible ? "text-cream/70 hover:bg-white/5" : "text-cream/30 hover:bg-white/5"
                }`}
              >
                {s.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <button
                onClick={() => openEdit(s)}
                aria-label="Edit"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-cream/70 hover:bg-[var(--gold)]/15 hover:text-[var(--gold)]"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  if (confirm(`Delete "${s.name}"?`)) removeService(s.id);
                }}
                aria-label="Delete"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-cream/70 hover:bg-rose-500/15 hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      />

      <AnimatePresence>
        {edit.mode !== "idle" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-3 md:p-6"
            onClick={closeModal}
          >
            <motion.div
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#241521]"
            >
              {/* Sticky header */}
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#241521] px-5 py-3.5">
                <div>
                  <h3 className="font-display text-base font-bold text-cream">
                    {edit.mode === "new" ? "New Service" : "Edit Service"}
                  </h3>
                  <p className="text-[11px] text-cream/50">Manage details, pricing & visibility</p>
                </div>
                <button
                  onClick={closeModal}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-cream/70 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable body */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                <ImageUploader
                  value={draft.image}
                  onChange={(url) => setDraft({ ...draft, image: url })}
                  label="Main Image (4:3)"
                  aspect="4/3"
                />

                {/* Gallery — multiple images/videos */}
                <div>
                  <label className="text-xs font-semibold text-cream/70 mb-2 block uppercase tracking-wider">
                    Gallery — Additional Photos / Videos ({draft.gallery?.length || 0})
                  </label>
                  <p className="text-[10px] text-cream/40 mb-2">Add multiple images or videos. They&apos;ll show in a carousel on the service detail page.</p>
                  <GalleryManager
                    items={draft.gallery || []}
                    onChange={(gallery) => setDraft({ ...draft, gallery })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Icon (emoji)">
                    <input
                      value={draft.icon}
                      onChange={(e) => setDraft({ ...draft, icon: e.target.value })}
                      placeholder="✨"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Category">
                    <select
                      value={draft.category}
                      onChange={(e) => setDraft({ ...draft, category: e.target.value as ManagedService["category"] })}
                      className={inputCls}
                    >
                      {SERVICE_CATEGORIES.map((c) => (
                        <option key={c} value={c} className="bg-[#241521]">{c}</option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field label="Name">
                  <input
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder="Service name"
                    className={inputCls}
                  />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Duration">
                    <input
                      value={draft.duration}
                      onChange={(e) => setDraft({ ...draft, duration: e.target.value })}
                      placeholder="e.g. 90 min"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Price (PKR)">
                    <input
                      type="number"
                      value={draft.price || ""}
                      onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
                      placeholder="0"
                      className={inputCls}
                    />
                  </Field>
                </div>

                <Field label="Original Price (PKR, optional)">
                  <input
                    type="number"
                    value={draft.originalPrice || ""}
                    onChange={(e) =>
                      setDraft({ ...draft, originalPrice: e.target.value ? Number(e.target.value) : undefined })
                    }
                    placeholder="For showing a discount"
                    className={inputCls}
                  />
                </Field>

                <Field label="Short Description">
                  <textarea
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    rows={2}
                    placeholder="One-line summary"
                    className={`${inputCls} resize-none`}
                  />
                </Field>

                <Field label="Long Description">
                  <textarea
                    value={draft.longDescription || ""}
                    onChange={(e) => setDraft({ ...draft, longDescription: e.target.value })}
                    rows={3}
                    placeholder="Detailed description shown in service modal"
                    className={`${inputCls} resize-none`}
                  />
                </Field>

                {/* Included items */}
                <Field label="What's Included (press Enter to add)">
                  <div className="flex gap-2">
                    <input
                      value={includedInput}
                      onChange={(e) => setIncludedInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addIncluded();
                        }
                      }}
                      placeholder="Add an item, then press Enter"
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={addIncluded}
                      className="shrink-0 rounded-lg bg-[var(--gold)]/15 px-3 text-xs font-medium text-[var(--gold)] hover:bg-[var(--gold)]/25"
                    >
                      Add
                    </button>
                  </div>
                  {draft.included.length > 0 && (
                    <ul className="mt-2 space-y-1.5">
                      {draft.included.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-1.5 text-xs text-cream/80"
                        >
                          <span className="truncate">{item}</span>
                          <button
                            onClick={() => removeIncluded(i)}
                            aria-label="Remove"
                            className="shrink-0 text-cream/40 hover:text-rose-400"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </Field>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Toggle
                    active={!!draft.trending}
                    onClick={() => setDraft({ ...draft, trending: !draft.trending })}
                    label="Trending"
                  />
                  <Toggle
                    active={!!draft.premium}
                    onClick={() => setDraft({ ...draft, premium: !draft.premium })}
                    label="Premium"
                  />
                  <Toggle
                    active={!!draft.visible}
                    onClick={() => setDraft({ ...draft, visible: !draft.visible })}
                    label={draft.visible ? "Visible" : "Hidden"}
                  />
                </div>
              </div>

              {/* Sticky footer */}
              <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-white/10 bg-[#241521] px-5 py-3">
                <button
                  onClick={closeModal}
                  className="rounded-full bg-white/5 px-4 py-2 text-xs font-medium text-cream/70 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={!draft.name.trim()}
                  className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] px-5 py-2 text-xs font-semibold text-white shadow-lg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" /> Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const inputCls =
  "w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-cream placeholder:text-cream/40 outline-none focus:border-[var(--gold)]/50 transition-colors";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/70">{label}</label>
      {children}
    </div>
  );
}

function Toggle({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "border-[var(--gold)]/40 bg-[var(--gold)]/15 text-[var(--gold)]"
          : "border-white/10 bg-white/5 text-cream/60"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-[var(--gold)]" : "bg-cream/40"}`} />
      {label}
    </button>
  );
}

// ============================================================================
// GalleryManager — manage multiple images/videos for a service
// ============================================================================
function GalleryManager({
  items,
  onChange,
}: {
  items: string[];
  onChange: (items: string[]) => void;
}) {
  const fileRef = useRef<HTMLElement>(null);
  const [urlInput, setUrlInput] = useState("");
  const [showUrl, setShowUrl] = useState(false);

  const isVideo = (url: string) =>
    url.includes("data:video") || url.match(/\.(mp4|webm|ogg|mov)(\?|$)/i);

  const addFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("File too large. Max 5MB for gallery items.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange([...items, reader.result as string]);
    reader.readAsDataURL(file);
    // Reset input so the same file can be selected again
    e.target.value = "";
  };

  const addUrl = () => {
    if (urlInput.trim()) {
      onChange([...items, urlInput.trim()]);
      setUrlInput("");
      setShowUrl(false);
    }
  };

  const removeItem = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= items.length) return;
    const newItems = [...items];
    [newItems[idx], newItems[newIdx]] = [newItems[newIdx], newItems[idx]];
    onChange(newItems);
  };

  return (
    <div className="space-y-2">
      {/* Grid of gallery items */}
      {items.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {items.map((url, idx) => (
            <div key={idx} className="group relative aspect-square rounded-lg overflow-hidden bg-white/5 border border-white/10">
              {isVideo(url) ? (
                <video src={url} className="h-full w-full object-cover" muted loop />
              ) : (
                <img src={url} alt={`Gallery ${idx + 1}`} className="h-full w-full object-cover" />
              )}
              {/* Video badge */}
              {isVideo(url) && (
                <span className="absolute top-1 left-1 rounded bg-black/70 px-1 py-0.5 text-[8px] font-bold text-white">VIDEO</span>
              )}
              {/* Remove */}
              <button
                onClick={() => removeItem(idx)}
                className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white opacity-0 group-hover:opacity-100 hover:bg-rose-500 transition-all"
                aria-label="Remove"
              >
                <X className="h-3 w-3" />
              </button>
              {/* Reorder */}
              <div className="absolute bottom-1 inset-x-1 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => moveItem(idx, -1)}
                  disabled={idx === 0}
                  className="flex h-5 w-5 items-center justify-center rounded bg-black/70 text-white disabled:opacity-30"
                  aria-label="Move left"
                >
                  <ChevronLeft className="h-3 w-3" />
                </button>
                <button
                  onClick={() => moveItem(idx, 1)}
                  disabled={idx === items.length - 1}
                  className="flex h-5 w-5 items-center justify-center rounded bg-black/70 text-white disabled:opacity-30"
                  aria-label="Move right"
                >
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add controls */}
      {showUrl ? (
        <div className="flex gap-2">
          <input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }}
            placeholder="https://images.unsplash.com/... or video URL"
            className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-cream placeholder:text-cream/40 outline-none focus:border-[var(--gold)]/50"
          />
          <button
            onClick={addUrl}
            className="rounded-lg bg-[var(--gold)]/20 px-3 py-2 text-xs font-medium text-[var(--gold)] hover:bg-[var(--gold)]/30"
          >
            Add
          </button>
          <button
            onClick={() => { setShowUrl(false); setUrlInput(""); }}
            className="rounded-lg bg-white/5 px-3 py-2 text-xs text-cream/60 hover:bg-white/10"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <label className="flex-1 cursor-pointer rounded-lg border border-dashed border-white/15 hover:border-[var(--gold)]/50 hover:bg-white/5 transition-all px-3 py-2.5 text-center">
            <input
              type="file"
              accept="image/*,video/*"
              onChange={addFile}
              className="hidden"
            />
            <span className="text-xs text-cream/60">📁 Upload photo or video</span>
          </label>
          <button
            onClick={() => setShowUrl(true)}
            className="rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-xs text-cream/60 hover:bg-white/10"
          >
            🔗 URL
          </button>
        </div>
      )}
    </div>
  );
}
