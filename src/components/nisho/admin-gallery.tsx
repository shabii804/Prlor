"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Eye, EyeOff, X, Save } from "lucide-react";
import {
  useGallery, GALLERY_CATEGORIES, type ManagedGalleryItem, type GalleryCategory,
} from "@/lib/gallery-store";
import { SortableList } from "./sortable-list";
import { ImageUploader } from "./image-uploader";

type EditState =
  | { mode: "idle" }
  | { mode: "new" }
  | { mode: "edit"; id: string };

const EMPTY_DRAFT: Omit<ManagedGalleryItem, "id" | "order"> = {
  category: "Baraat",
  image: "",
  title: "",
  bride: "",
  visible: true,
};

export function GalleryAdmin() {
  const items = useGallery((s) => s.items);
  const addItem = useGallery((s) => s.addItem);
  const updateItem = useGallery((s) => s.updateItem);
  const removeItem = useGallery((s) => s.removeItem);
  const toggleVisible = useGallery((s) => s.toggleVisible);
  const reorder = useGallery((s) => s.reorder);

  const [edit, setEdit] = useState<EditState>({ mode: "idle" });
  const [draft, setDraft] = useState<Omit<ManagedGalleryItem, "id" | "order">>(EMPTY_DRAFT);

  const sorted = [...items].sort((a, b) => a.order - b.order);

  const openNew = () => {
    setDraft(EMPTY_DRAFT);
    setEdit({ mode: "new" });
  };

  const openEdit = (g: ManagedGalleryItem) => {
    const { id: _id, order: _order, ...rest } = g;
    void _id; void _order;
    setDraft(rest);
    setEdit({ mode: "edit", id: g.id });
  };

  const closeModal = () => {
    setEdit({ mode: "idle" });
    setDraft(EMPTY_DRAFT);
  };

  const handleSave = () => {
    if (!draft.title.trim()) return;
    if (edit.mode === "new") {
      addItem(draft);
    } else if (edit.mode === "edit") {
      updateItem(edit.id, draft);
    }
    closeModal();
  };

  const handleReorder = (list: ManagedGalleryItem[]) => {
    reorder(list.map((i) => i.id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-cream">Bridal Gallery</h2>
          <p className="text-xs text-cream/60">{sorted.length} images · drag to reorder</p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] px-4 py-2 text-xs font-semibold text-white shadow-lg hover:opacity-90 transition-opacity"
        >
          <Plus className="h-3.5 w-3.5" /> Add Image
        </button>
      </div>

      <SortableList
        items={sorted}
        onReorder={handleReorder}
        renderItem={(g) => (
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:border-[var(--gold)]/30 transition-colors">
            <div className="h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-white/5">
              {g.image ? (
                <img src={g.image} alt={g.title} className="h-full w-full object-cover" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-semibold text-cream">{g.title}</h3>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-cream/60">
                <span className="rounded-full bg-[var(--gold)]/15 px-2 py-0.5 font-medium text-[var(--gold)]">
                  {g.category}
                </span>
                {g.bride ? <span>Bride: {g.bride}</span> : null}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => toggleVisible(g.id)}
                aria-label={g.visible ? "Hide" : "Show"}
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  g.visible ? "text-cream/70 hover:bg-white/5" : "text-cream/30 hover:bg-white/5"
                }`}
              >
                {g.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <button
                onClick={() => openEdit(g)}
                aria-label="Edit"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-cream/70 hover:bg-[var(--gold)]/15 hover:text-[var(--gold)]"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  if (confirm(`Delete "${g.title}"?`)) removeItem(g.id);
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
              className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#241521]"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#241521] px-5 py-3.5">
                <div>
                  <h3 className="font-display text-base font-bold text-cream">
                    {edit.mode === "new" ? "New Gallery Image" : "Edit Gallery Image"}
                  </h3>
                  <p className="text-[11px] text-cream/50">Showcase your best bridal looks</p>
                </div>
                <button
                  onClick={closeModal}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-cream/70 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                <ImageUploader
                  value={draft.image}
                  onChange={(url) => setDraft({ ...draft, image: url })}
                  label="Gallery Image (4:3)"
                  aspect="4/3"
                />

                <Field label="Title">
                  <input
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    placeholder="e.g. Royal Red Bridal"
                    className={inputCls}
                  />
                </Field>

                <Field label="Category">
                  <div className="flex flex-wrap gap-2">
                    {GALLERY_CATEGORIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setDraft({ ...draft, category: c as GalleryCategory })}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                          draft.category === c
                            ? "border-[var(--gold)]/40 bg-[var(--gold)]/15 text-[var(--gold)]"
                            : "border-white/10 bg-white/5 text-cream/60 hover:bg-white/10"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </Field>

                <Field label="Bride Name (optional)">
                  <input
                    value={draft.bride || ""}
                    onChange={(e) => setDraft({ ...draft, bride: e.target.value })}
                    placeholder="Bride's first name"
                    className={inputCls}
                  />
                </Field>

                <Toggle
                  active={!!draft.visible}
                  onClick={() => setDraft({ ...draft, visible: !draft.visible })}
                  label={draft.visible ? "Visible" : "Hidden"}
                />
              </div>

              <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-white/10 bg-[#241521] px-5 py-3">
                <button
                  onClick={closeModal}
                  className="rounded-full bg-white/5 px-4 py-2 text-xs font-medium text-cream/70 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={!draft.title.trim()}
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
