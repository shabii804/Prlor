"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Eye, EyeOff, X, Save, ArrowRight } from "lucide-react";
import {
  useBeforeAfter, TRANSFORMATION_CATEGORIES, type ManagedBeforeAfter,
} from "@/lib/before-after-store";
import { SortableList } from "./sortable-list";
import { ImageUploader } from "./image-uploader";

type EditState =
  | { mode: "idle" }
  | { mode: "new" }
  | { mode: "edit"; id: string };

const EMPTY_DRAFT: Omit<ManagedBeforeAfter, "id" | "order"> = {
  title: "",
  description: "",
  category: "Bridal",
  beforeImage: "",
  afterImage: "",
  visible: true,
};

export function BeforeAfterAdmin() {
  const items = useBeforeAfter((s) => s.items);
  const addItem = useBeforeAfter((s) => s.addItem);
  const updateItem = useBeforeAfter((s) => s.updateItem);
  const removeItem = useBeforeAfter((s) => s.removeItem);
  const toggleVisible = useBeforeAfter((s) => s.toggleVisible);
  const reorder = useBeforeAfter((s) => s.reorder);

  const [edit, setEdit] = useState<EditState>({ mode: "idle" });
  const [draft, setDraft] = useState<Omit<ManagedBeforeAfter, "id" | "order">>(EMPTY_DRAFT);

  const sorted = [...items].sort((a, b) => a.order - b.order);

  const openNew = () => {
    setDraft(EMPTY_DRAFT);
    setEdit({ mode: "new" });
  };

  const openEdit = (b: ManagedBeforeAfter) => {
    const { id: _id, order: _order, ...rest } = b;
    void _id; void _order;
    setDraft(rest);
    setEdit({ mode: "edit", id: b.id });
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

  const handleReorder = (list: ManagedBeforeAfter[]) => {
    reorder(list.map((i) => i.id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-cream">Before / After</h2>
          <p className="text-xs text-cream/60">{sorted.length} transformations · drag to reorder</p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] px-4 py-2 text-xs font-semibold text-white shadow-lg hover:opacity-90 transition-opacity"
        >
          <Plus className="h-3.5 w-3.5" /> Add Transformation
        </button>
      </div>

      <SortableList
        items={sorted}
        onReorder={handleReorder}
        renderItem={(b) => (
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:border-[var(--gold)]/30 transition-colors">
            <div className="flex shrink-0 items-center gap-1">
              <div className="h-12 w-16 overflow-hidden rounded-lg bg-white/5">
                {b.beforeImage ? (
                  <img src={b.beforeImage} alt="Before" className="h-full w-full object-cover grayscale" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] text-cream/30">Before</div>
                )}
              </div>
              <ArrowRight className="h-3 w-3 text-cream/40" />
              <div className="h-12 w-16 overflow-hidden rounded-lg bg-white/5">
                {b.afterImage ? (
                  <img src={b.afterImage} alt="After" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] text-cream/30">After</div>
                )}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-semibold text-cream">{b.title}</h3>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-cream/60">
                <span className="rounded-full bg-[var(--gold)]/15 px-2 py-0.5 font-medium text-[var(--gold)]">
                  {b.category}
                </span>
                <span className="truncate">{b.description}</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => toggleVisible(b.id)}
                aria-label={b.visible ? "Hide" : "Show"}
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  b.visible ? "text-cream/70 hover:bg-white/5" : "text-cream/30 hover:bg-white/5"
                }`}
              >
                {b.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <button
                onClick={() => openEdit(b)}
                aria-label="Edit"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-cream/70 hover:bg-[var(--gold)]/15 hover:text-[var(--gold)]"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  if (confirm(`Delete "${b.title}"?`)) removeItem(b.id);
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
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#241521] px-5 py-3.5">
                <div>
                  <h3 className="font-display text-base font-bold text-cream">
                    {edit.mode === "new" ? "New Transformation" : "Edit Transformation"}
                  </h3>
                  <p className="text-[11px] text-cream/50">Showcase dramatic before/after results</p>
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <ImageUploader
                    value={draft.beforeImage}
                    onChange={(url) => setDraft({ ...draft, beforeImage: url })}
                    label="Before Image (3:2)"
                    aspect="3/2"
                  />
                  <ImageUploader
                    value={draft.afterImage}
                    onChange={(url) => setDraft({ ...draft, afterImage: url })}
                    label="After Image (3:2)"
                    aspect="3/2"
                  />
                </div>

                <Field label="Title">
                  <input
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    placeholder="e.g. Bridal Glow Transformation"
                    className={inputCls}
                  />
                </Field>

                <Field label="Description">
                  <textarea
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    rows={3}
                    placeholder="What was done & the result"
                    className={`${inputCls} resize-none`}
                  />
                </Field>

                <Field label="Category">
                  <div className="flex flex-wrap gap-2">
                    {TRANSFORMATION_CATEGORIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setDraft({ ...draft, category: c })}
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
