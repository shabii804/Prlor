"use client";

import { useState, useEffect } from "react";
import { Save, RotateCcw, Phone, Mail, MapPin, Clock, Globe, Instagram, Facebook, Youtube, MessageCircle } from "lucide-react";
import { useSettings, type SalonSettings } from "@/lib/settings-store";
import { useToast } from "@/hooks/use-toast";

// TikTok icon (lucide doesn't have one)
function TikTokIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
    </svg>
  );
}

export function SettingsAdmin() {
  const settings = useSettings((s) => s.settings);
  const updateSettings = useSettings((s) => s.updateSettings);
  const reset = useSettings((s) => s.reset);
  const { toast } = useToast();

  const defaultSettings: SalonSettings = {
    name: "",
    tagline: "",
    address: "",
    phone: "",
    whatsapp: "",
    email: "",
    hours: [],
    social: { instagram: "", tiktok: "", facebook: "", youtube: "" },
    mapUrl: "",
  };

  const [form, setForm] = useState<SalonSettings>(settings ?? defaultSettings);

  useEffect(() => {
    setForm(settings ?? defaultSettings);
  }, [settings]);
  useEffect(() => {
    // load latest settings from server when admin settings opens
    void (useSettings as any).getState?.()?.loadFromServer?.();
  }, []);
  const [saved, setSaved] = useState(false);

  const save = () => {
    // optimistic UI: show saving state
    setSaved(true);
    (async () => {
      try {
        const res = await fetch("/api/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Failed to save settings");
        const data = await res.json();
        if (data?.settings) {
          updateSettings(data.settings);
          toast({ title: "Settings saved ✓", description: "Changes are now live on the website." });
        } else {
          throw new Error(data?.error || "Unknown response");
        }
      } catch (e) {
        toast({ title: "Save failed", description: (e as Error).message || "Please try again.", variant: "destructive" });
        // revert local form to current store value
        setForm(useSettings.getState().settings);
      } finally {
        setTimeout(() => setSaved(false), 2000);
      }
    })();
  };

  const updateHour = (idx: number, field: "day" | "time", value: string) => {
    const hours = [...(form.hours ?? [])];
    hours[idx] = { ...(hours[idx] ?? { day: "", time: "" }), [field]: value };
    setForm({ ...form, hours });
  };

  const addHour = () => setForm({ ...form, hours: [...(form.hours ?? []), { day: "", time: "" }] });
  const removeHour = (idx: number) => setForm({ ...form, hours: (form.hours ?? []).filter((_, i) => i !== idx) });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-cream">Salon Settings</h2>
          <p className="text-sm text-cream/60">Manage salon name, contact info, hours, social links — updates the website instantly</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { if (confirm("Reset all settings to defaults?")) { reset(); setForm(useSettings.getState().settings); } }}
            className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 text-cream/70 px-4 py-2 text-sm hover:bg-white/10 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            onClick={save}
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-5 py-2 text-sm font-semibold shadow-md hover:scale-105 transition-transform"
          >
            <Save className="h-4 w-4" /> {saved ? "Saved ✓" : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Save confirmation banner */}
      {saved && (
        <div className="rounded-2xl bg-green-500/10 border border-green-500/30 p-3 flex items-center gap-2">
          <span className="text-sm text-green-400 font-medium">✓ Settings saved — website updated instantly</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* ===== Basic Info ===== */}
        <div className="rounded-2xl bg-[#0f0f0f] border border-white/10 p-5 space-y-4">
          <h3 className="font-display text-base font-bold text-cream mb-1">Basic Information</h3>

          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Salon Name</label>
            <input
              value={form.name ?? defaultSettings.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider">Tagline</label>
            <input
              value={form.tagline ?? defaultSettings.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider flex items-center gap-1">
              <MapPin className="h-3 w-3" /> Address
            </label>
            <textarea
              value={form.address ?? defaultSettings.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              rows={2}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider flex items-center gap-1">
                <Phone className="h-3 w-3" /> Phone
              </label>
              <input
                value={form.phone ?? defaultSettings.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider flex items-center gap-1">
                <MessageCircle className="h-3 w-3" /> WhatsApp
              </label>
              <input
                value={form.whatsapp ?? defaultSettings.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider flex items-center gap-1">
              <Mail className="h-3 w-3" /> Email
            </label>
            <input
              value={form.email ?? defaultSettings.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider flex items-center gap-1">
              <Globe className="h-3 w-3" /> Google Maps Embed URL
            </label>
            <input
              value={form.mapUrl ?? defaultSettings.mapUrl}
              onChange={(e) => setForm({ ...form, mapUrl: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-xs text-cream outline-none focus:border-[var(--gold)]/50"
            />
            <p className="text-[10px] text-cream/40 mt-1">Go to Google Maps → Share → Embed a map → copy the src URL</p>
          </div>
        </div>

        {/* ===== Hours + Social ===== */}
        <div className="space-y-4">
          {/* Working Hours */}
          <div className="rounded-2xl bg-[#0f0f0f] border border-white/10 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-base font-bold text-cream flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--gold)]" /> Working Hours
              </h3>
              <button onClick={addHour} className="text-xs text-[var(--gold)] hover:underline">+ Add row</button>
            </div>
            <div className="space-y-2">
              {(form.hours ?? []).map((h, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    value={h.day}
                    onChange={(e) => updateHour(idx, "day", e.target.value)}
                    placeholder="Monday - Friday"
                    className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-cream outline-none focus:border-[var(--gold)]/50"
                  />
                  <input
                    value={h.time}
                    onChange={(e) => updateHour(idx, "time", e.target.value)}
                    placeholder="10 AM - 9 PM"
                    className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-cream outline-none focus:border-[var(--gold)]/50"
                  />
                  <button
                    onClick={() => removeHour(idx)}
                    className="text-rose-400 hover:text-rose-300 px-1 text-sm"
                    aria-label="Remove row"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Social Media */}
          <div className="rounded-2xl bg-[#0f0f0f] border border-white/10 p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-cream mb-1">Social Media</h3>

            <div>
              <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider flex items-center gap-1">
                <Instagram className="h-3 w-3 text-pink-400" /> Instagram
              </label>
              <input
                value={(form.social ?? defaultSettings.social).instagram}
                onChange={(e) => setForm({ ...form, social: { ...(form.social ?? defaultSettings.social), instagram: e.target.value } })}
                placeholder="@nishossalon"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider flex items-center gap-1">
                <TikTokIcon className="h-3 w-3" /> TikTok
              </label>
              <input
                value={(form.social ?? defaultSettings.social).tiktok}
                onChange={(e) => setForm({ ...form, social: { ...(form.social ?? defaultSettings.social), tiktok: e.target.value } })}
                placeholder="@nishossalon"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider flex items-center gap-1">
                <Facebook className="h-3 w-3 text-blue-400" /> Facebook
              </label>
              <input
                value={(form.social ?? defaultSettings.social).facebook}
                onChange={(e) => setForm({ ...form, social: { ...(form.social ?? defaultSettings.social), facebook: e.target.value } })}
                placeholder="NishosSalon"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-cream/70 mb-1.5 block uppercase tracking-wider flex items-center gap-1">
                <Youtube className="h-3 w-3 text-red-400" /> YouTube
              </label>
              <input
                value={(form.social ?? defaultSettings.social).youtube}
                onChange={(e) => setForm({ ...form, social: { ...(form.social ?? defaultSettings.social), youtube: e.target.value } })}
                placeholder="@nishossalon (optional)"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-cream outline-none focus:border-[var(--gold)]/50"
              />
            </div>
          </div>

          {/* Live Preview */}
          <div className="rounded-2xl bg-[#0f0f0f] border border-white/10 p-5">
            <h3 className="font-display text-base font-bold text-cream mb-3">Live Preview (Footer)</h3>
            <div className="rounded-xl bg-white p-4 text-[var(--deep-plum)]">
              <div className="font-display text-xl font-bold text-gradient-gold">{form.name ?? defaultSettings.name}</div>
              <div className="text-xs text-[var(--deep-plum)]/60 mt-1">{form.tagline ?? defaultSettings.tagline}</div>
              <div className="mt-2 space-y-1 text-xs text-[var(--deep-plum)]/70">
                <div className="flex items-center gap-1.5"><MapPin className="h-3 w-3 text-[var(--gold)]" /> {form.address ?? defaultSettings.address}</div>
                <div className="flex items-center gap-1.5"><Phone className="h-3 w-3 text-[var(--gold)]" /> {form.phone ?? defaultSettings.phone}</div>
                <div className="flex items-center gap-1.5"><Mail className="h-3 w-3 text-[var(--gold)]" /> {form.email ?? defaultSettings.email}</div>
                {(form.hours ?? []).map((h, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5"><Clock className="h-3 w-3 text-[var(--gold)]" /> {h.day}</span>
                    <span>{h.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
