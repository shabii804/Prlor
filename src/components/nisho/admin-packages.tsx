"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Eye, EyeOff, X, Save, Flame } from "lucide-react";
import { usePackages, type ManagedPackage } from "@/lib/packages-store";
import { SortableList } from "./sortable-list";
import { ImageUploader } from "./image-uploader";

type EditState =
  | { mode: "idle" }
  | { mode: "new" }
  | { mode: "edit"; id: string };

const EMPTY_DRAFT: Omit<ManagedPackage, "id" | "order"> = {
  name: "",
  tagline: "",
  price: 0,
  originalPrice: undefined,
  duration: "",
  features: [],
  popular: false,
  badge: "",
  gradient: "from-gold/30 to-rose-gold/20",
  image: "",
  visible: true,
  createdAt: new Date().toISOString(),
};

export function PackagesAdmin() {
  const packages = usePackages((s) => s.packages);
  const addPackage = usePackages((s) => s.addPackage);
  const updatePackage = usePackages((s) => s.updatePackage);
  const removePackage = usePackages((s) => s.removePackage);
  const toggleVisible = usePackages((s) => s.toggleVisible);
  const reorder = usePackages((s) => s.reorder);

  const [edit, setEdit] = useState<EditState>({ mode: "idle" });
  const [draft, setDraft] = useState<Omit<ManagedPackage, "id" | "order">>(EMPTY_DRAFT);
  const [featureInput, setFeatureInput] = useState("");

  const sorted = [...packages].sort((a, b) => a.order - b.order);

  const openNew = () => {
    setDraft(EMPTY_DRAFT);
    setFeatureInput("");
    setEdit({ mode: "new" });
  };

  const openEdit = (p: ManagedPackage) => {
    const { id: _id, order: _order, ...rest } = p;
    void _id; void _order;
    setDraft(rest);
    setFeatureInput("");
    setEdit({ mode: "edit", id: p.id });
  };

  const closeModal = () => {
    setEdit({ mode: "idle" });
    setDraft(EMPTY_DRAFT);
    setFeatureInput("");
  };

  const handleSave = () => {
    if (!draft.name.trim()) return;
    const payload = { ...draft, price: Number(draft.price) || 0 };
    if (edit.mode === "new") {
      addPackage(payload);
    } else if (edit.mode === "edit") {
      updatePackage(edit.id, payload);
    }
    closeModal();
  };

  const addFeature = () => {
    const v = featureInput.trim();
    if (!v) return;
    setDraft({ ...draft, features: [...draft.features, v] });
    setFeatureInput("");
  };

  const removeFeature = (i: number) => {
    setDraft({ ...draft, features: draft.features.filter((_, idx) => idx !== i) });
  };

  const handleReorder = (items: ManagedPackage[]) => {
    reorder(items.map((i) => i.id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-cream">Packages</h2>
          <p className="text-xs text-cream/60">{sorted.length} packages · drag to reorder</p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] px-4 py-2 text-xs font-semibold text-white shadow-lg hover:opacity-90 transition-opacity"
        >
          <Plus className="h-3.5 w-3.5" /> Add Package
        </button>
      </div>

      <SortableList
        items={sorted}
        onReorder={handleReorder}
        renderItem={(p) => (
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:border-[var(--gold)]/30 transition-colors">
            <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-white/5">
              {p.image ? (
                <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-semibold text-cream">{p.name}</h3>
                {p.popular && <Flame className="h-3.5 w-3.5 text-[var(--gold)]" />}
                {p.badge && (
                  <span className="rounded-full bg-[var(--gold)]/15 px-2 py-0.5 text-[10px] font-medium text-[var(--gold)]">
                    {p.badge}
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-cream/60">
                <span className="truncate">{p.tagline}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                <span className="text-[var(--gold)] font-medium">Rs {p.price.toLocaleString()}</span>
                {p.originalPrice ? (
                  <span className="line-through opacity-50 text-cream/50">Rs {p.originalPrice.toLocaleString()}</span>
                ) : null}
                <span className="text-cream/40">· {p.duration}</span>
                <span className="text-cream/40">· {p.features.length} features</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => toggleVisible(p.id)}
                aria-label={p.visible ? "Hide" : "Show"}
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  p.visible ? "text-cream/70 hover:bg-white/5" : "text-cream/30 hover:bg-white/5"
                }`}
              >
                {p.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <button
                onClick={() => openEdit(p)}
                aria-label="Edit"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-cream/70 hover:bg-[var(--gold)]/15 hover:text-[var(--gold)]"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  if (confirm(`Delete "${p.name}"?`)) removePackage(p.id);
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
                    {edit.mode === "new" ? "New Package" : "Edit Package"}
                  </h3>
                  <p className="text-[11px] text-cream/50">Bundle services & set pricing</p>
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
                  label="Package Image (16:10)"
                  aspect="16/10"
                />

                <Field label="Name">
                  <input
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder="Package name"
                    className={inputCls}
                  />
                </Field>

                <Field label="Tagline">
                  <input
                    value={draft.tagline}
                    onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                    placeholder="Short marketing tagline"
                    className={inputCls}
                  />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Price (PKR)">
                    <input
                      type="number"
                      value={draft.price || ""}
                      onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
                      placeholder="0"
                      className={inputCls}
                    />
                  </Field>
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
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Duration">
                    <input
                      value={draft.duration}
                      onChange={(e) => setDraft({ ...draft, duration: e.target.value })}
                      placeholder="e.g. 5 hrs · 2 sessions"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Badge (optional)">
                    <input
                      value={draft.badge || ""}
                      onChange={(e) => setDraft({ ...draft, badge: e.target.value })}
                      placeholder="e.g. Most Loved"
                      className={inputCls}
                    />
                  </Field>
                </div>

                <Field label="Features (press Enter to add)">
                  <div className="flex gap-2">
                    <input
                      value={featureInput}
                      onChange={(e) => setFeatureInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addFeature();
                        }
                      }}
                      placeholder="Add a feature, then press Enter"
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={addFeature}
                      className="shrink-0 rounded-lg bg-[var(--gold)]/15 px-3 text-xs font-medium text-[var(--gold)] hover:bg-[var(--gold)]/25"
                    >
                      Add
                    </button>
                  </div>
                  {draft.features.length > 0 && (
                    <ul className="mt-2 space-y-1.5">
                      {draft.features.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-1.5 text-xs text-cream/80"
                        >
                          <span className="truncate">{item}</span>
                          <button
                            onClick={() => removeFeature(i)}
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
                    active={!!draft.popular}
                    onClick={() => setDraft({ ...draft, popular: !draft.popular })}
                    label="Popular"
                  />
                  <Toggle
                    active={!!draft.visible}
                    onClick={() => setDraft({ ...draft, visible: !draft.visible })}
                    label={draft.visible ? "Visible" : "Hidden"}
                  />
                </div>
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
