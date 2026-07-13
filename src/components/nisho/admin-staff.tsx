"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Eye, EyeOff, X, Save, Star } from "lucide-react";
import { useStaff, type ManagedStaff } from "@/lib/staff-store";
import { SortableList } from "./sortable-list";
import { ImageUploader } from "./image-uploader";

type EditState =
  | { mode: "idle" }
  | { mode: "new" }
  | { mode: "edit"; id: string };

type Availability = ManagedStaff["availability"];

const AVAILABILITY_OPTIONS: Availability[] = ["Available", "Busy", "Off"];

const AVAILABILITY_STYLES: Record<Availability, string> = {
  Available: "bg-green-500/15 text-green-400 border-green-500/30",
  Busy: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Off: "bg-rose-500/15 text-rose-400 border-rose-500/30",
};

const EMPTY_DRAFT: Omit<ManagedStaff, "id" | "order"> = {
  name: "",
  role: "",
  specialization: [],
  experience: 0,
  rating: 5,
  reviews: 0,
  image: "",
  portfolio: [],
  workingHours: "",
  onVacation: false,
  availability: "Available",
  visible: true,
};

export function StaffAdmin() {
  const staff = useStaff((s) => s.staff);
  const addStaff = useStaff((s) => s.addStaff);
  const updateStaff = useStaff((s) => s.updateStaff);
  const removeStaff = useStaff((s) => s.removeStaff);
  const toggleVisible = useStaff((s) => s.toggleVisible);
  const reorder = useStaff((s) => s.reorder);

  const [edit, setEdit] = useState<EditState>({ mode: "idle" });
  const [draft, setDraft] = useState<Omit<ManagedStaff, "id" | "order">>(EMPTY_DRAFT);
  const [specInput, setSpecInput] = useState("");

  const sorted = [...staff].sort((a, b) => a.order - b.order);

  const openNew = () => {
    setDraft(EMPTY_DRAFT);
    setSpecInput("");
    setEdit({ mode: "new" });
  };

  const openEdit = (s: ManagedStaff) => {
    const { id: _id, order: _order, ...rest } = s;
    void _id; void _order;
    setDraft(rest);
    setSpecInput("");
    setEdit({ mode: "edit", id: s.id });
  };

  const closeModal = () => {
    setEdit({ mode: "idle" });
    setDraft(EMPTY_DRAFT);
    setSpecInput("");
  };

  const handleSave = () => {
    if (!draft.name.trim()) return;
    const payload = {
      ...draft,
      experience: Number(draft.experience) || 0,
      rating: Number(draft.rating) || 0,
      reviews: Number(draft.reviews) || 0,
    };
    if (edit.mode === "new") {
      addStaff(payload);
    } else if (edit.mode === "edit") {
      updateStaff(edit.id, payload);
    }
    closeModal();
  };

  const addSpec = () => {
    const v = specInput.trim();
    if (!v) return;
    setDraft({ ...draft, specialization: [...draft.specialization, v] });
    setSpecInput("");
  };

  const removeSpec = (i: number) => {
    setDraft({
      ...draft,
      specialization: draft.specialization.filter((_, idx) => idx !== i),
    });
  };

  const handleReorder = (items: ManagedStaff[]) => {
    reorder(items.map((i) => i.id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-cream">Staff & Artists</h2>
          <p className="text-xs text-cream/60">{sorted.length} team members · drag to reorder</p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] px-4 py-2 text-xs font-semibold text-white shadow-lg hover:opacity-90 transition-opacity"
        >
          <Plus className="h-3.5 w-3.5" /> Add Staff
        </button>
      </div>

      <SortableList
        items={sorted}
        onReorder={handleReorder}
        renderItem={(s) => (
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:border-[var(--gold)]/30 transition-colors">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-white/5">
              {s.image ? (
                <img src={s.image} alt={s.name} className="h-full w-full object-cover" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-semibold text-cream">{s.name}</h3>
              <p className="truncate text-[11px] text-cream/60">{s.role}</p>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-cream/50">
                <span className="flex items-center gap-0.5 text-[var(--gold)]">
                  <Star className="h-3 w-3" fill="currentColor" /> {s.rating}
                </span>
                <span>{s.reviews} reviews</span>
                <span>· {s.experience} yrs exp</span>
              </div>
            </div>
            <span
              className={`hidden sm:inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${AVAILABILITY_STYLES[s.availability]}`}
            >
              {s.availability}
            </span>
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
                  if (confirm(`Remove "${s.name}" from staff?`)) removeStaff(s.id);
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
                    {edit.mode === "new" ? "New Staff Member" : "Edit Staff Member"}
                  </h3>
                  <p className="text-[11px] text-cream/50">Manage artist profile & availability</p>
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
                  label="Profile Photo (1:1)"
                  aspect="1/1"
                />

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Name">
                    <input
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      placeholder="Full name"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Role">
                    <input
                      value={draft.role}
                      onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                      placeholder="e.g. Senior Hair Stylist"
                      className={inputCls}
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <Field label="Experience (yrs)">
                    <input
                      type="number"
                      value={draft.experience || ""}
                      onChange={(e) => setDraft({ ...draft, experience: Number(e.target.value) })}
                      placeholder="0"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Rating (0–5)">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="5"
                      value={draft.rating || ""}
                      onChange={(e) => setDraft({ ...draft, rating: Number(e.target.value) })}
                      placeholder="5.0"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Reviews">
                    <input
                      type="number"
                      value={draft.reviews || ""}
                      onChange={(e) => setDraft({ ...draft, reviews: Number(e.target.value) })}
                      placeholder="0"
                      className={inputCls}
                    />
                  </Field>
                </div>

                <Field label="Working Hours">
                  <input
                    value={draft.workingHours}
                    onChange={(e) => setDraft({ ...draft, workingHours: e.target.value })}
                    placeholder="e.g. 10:00 AM - 8:00 PM"
                    className={inputCls}
                  />
                </Field>

                <Field label="Availability">
                  <div className="flex gap-2">
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setDraft({ ...draft, availability: opt })}
                        className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                          draft.availability === opt
                            ? AVAILABILITY_STYLES[opt]
                            : "border-white/10 bg-white/5 text-cream/60 hover:bg-white/10"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </Field>

                <Field label="Specializations (press Enter to add)">
                  <div className="flex gap-2">
                    <input
                      value={specInput}
                      onChange={(e) => setSpecInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addSpec();
                        }
                      }}
                      placeholder="e.g. Bridal Makeup, Balayage"
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={addSpec}
                      className="shrink-0 rounded-lg bg-[var(--gold)]/15 px-3 text-xs font-medium text-[var(--gold)] hover:bg-[var(--gold)]/25"
                    >
                      Add
                    </button>
                  </div>
                  {draft.specialization.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {draft.specialization.map((spec, i) => (
                        <span
                          key={i}
                          className="flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-xs text-cream/80"
                        >
                          {spec}
                          <button
                            onClick={() => removeSpec(i)}
                            aria-label="Remove"
                            className="text-cream/40 hover:text-rose-400"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </Field>

                <div className="flex flex-wrap gap-2 pt-1">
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
