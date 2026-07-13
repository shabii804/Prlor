"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Upload, Sparkles, Loader2, Camera, Wand2, RefreshCw,
  CheckCircle2, Calendar,
} from "lucide-react";
import { useUI } from "@/lib/ui-store";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";

const OCCASIONS = [
  { id: "everyday", label: "Everyday Glam", icon: "✨" },
  { id: "wedding", label: "Wedding / Bridal", icon: "👰" },
  { id: "party", label: "Party / Event", icon: "💃" },
  { id: "engagement", label: "Engagement / Nikkah", icon: "💍" },
  { id: "professional", label: "Professional / Office", icon: "💼" },
  { id: "vacation", label: "Vacation Glow", icon: "🏖️" },
];

export function ConsultationModal() {
  const { consultationOpen, closeConsultation, openBooking } = useUI();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [image, setImage] = useState<string | null>(null);
  const [occasion, setOccasion] = useState("everyday");
  const [preferences, setPreferences] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast({ title: "Image too large", description: "Please upload an image under 4MB.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const onAnalyze = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageData: image,
          occasion,
          preferences,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setResult(data.recommendation);
        toast({ title: "Your consultation is ready! ✨", description: "Personalized recommendations just for you." });
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      toast({
        title: "Using offline recommendations",
        description: "AI service is busy — showing curated suggestions instead.",
      });
      const data = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageData: image, occasion, preferences }),
      }).then((r) => r.json()).catch(() => ({ recommendation: null }));
      if (data.recommendation) setResult(data.recommendation);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setPreferences("");
    setResult(null);
    setOccasion("everyday");
  };

  return (
    <AnimatePresence>
      {consultationOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeConsultation}
          className="fixed inset-0 z-[75] bg-[var(--deep-plum)]/50 backdrop-blur-md flex items-start justify-center p-3 md:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-3xl bg-white border border-[var(--gold)]/25 shadow-deep my-6 overflow-hidden"
          >
            {/* Header — light with gold accent bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white/95 backdrop-blur-sm px-5 md:px-7 py-4 border-b border-[var(--gold)]/15">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--rose-gold)] shadow-gold-glow">
                  <Wand2 className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--deep-plum)]">AI Beauty Consultation</h2>
                  <p className="text-xs text-[var(--deep-plum)]/60">Personalized recommendations in seconds</p>
                </div>
              </div>
              <button
                onClick={closeConsultation}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--cream)] text-[var(--deep-plum)]/70 hover:bg-[var(--soft-pink)]/50 hover:text-[var(--rose-gold)] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 md:p-7 max-h-[70vh] overflow-y-auto">
              {!result ? (
                <div className="space-y-6">
                  {/* Photo upload */}
                  <div>
                    <label className="text-xs font-semibold text-[var(--deep-plum)]/70 mb-2 block uppercase tracking-wider">
                      Upload Your Photo <span className="text-[var(--deep-plum)]/40 normal-case">(optional but recommended)</span>
                    </label>
                    <div
                      onClick={() => fileRef.current?.click()}
                      className="relative aspect-video rounded-2xl border-2 border-dashed border-[var(--gold)]/30 hover:border-[var(--gold)]/60 hover:bg-[var(--cream)]/50 transition-all cursor-pointer overflow-hidden group"
                    >
                      {image ? (
                        <>
                          <img src={image} alt="Your upload" className="absolute inset-0 h-full w-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-sm text-white flex items-center gap-2">
                              <RefreshCw className="h-4 w-4" /> Change photo
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-[var(--deep-plum)]/60">
                          <Camera className="h-10 w-10 mb-2 text-[var(--gold)]" />
                          <p className="text-sm font-medium">Tap to upload a selfie</p>
                          <p className="text-xs text-[var(--deep-plum)]/40 mt-1">JPG/PNG · Max 4MB</p>
                        </div>
                      )}
                    </div>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      onChange={onFile}
                      className="hidden"
                    />
                    <p className="mt-2 text-[11px] text-[var(--deep-plum)]/55 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                      Your photo stays private — processed once, never stored.
                    </p>
                  </div>

                  {/* Occasion */}
                  <div>
                    <label className="text-xs font-semibold text-[var(--deep-plum)]/70 mb-2 block uppercase tracking-wider">
                      What&apos;s the occasion?
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {OCCASIONS.map((o) => (
                        <button
                          key={o.id}
                          onClick={() => setOccasion(o.id)}
                          className={`flex items-center gap-2 rounded-xl p-2.5 text-left transition-all border ${
                            occasion === o.id
                              ? "bg-gradient-to-br from-[var(--gold)]/15 to-[var(--rose-gold)]/10 border-[var(--gold)] shadow-sm"
                              : "bg-white border-[var(--gold)]/15 hover:border-[var(--gold)]/40 hover:bg-[var(--cream)]/50"
                          }`}
                        >
                          <span className="text-lg">{o.icon}</span>
                          <span className="text-xs font-medium text-[var(--deep-plum)]">{o.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preferences */}
                  <div>
                    <label className="text-xs font-semibold text-[var(--deep-plum)]/70 mb-2 block uppercase tracking-wider">
                      Your preferences <span className="text-[var(--deep-plum)]/40 normal-case">(optional)</span>
                    </label>
                    <textarea
                      value={preferences}
                      onChange={(e) => setPreferences(e.target.value)}
                      placeholder="e.g. I have warm undertones, oily skin, want low-maintenance hair..."
                      rows={3}
                      className="w-full rounded-xl bg-[var(--cream)]/60 border border-[var(--gold)]/20 px-4 py-3 text-sm text-[var(--deep-plum)] placeholder:text-[var(--deep-plum)]/40 outline-none focus:border-[var(--gold)]/60 focus:bg-white focus:ring-2 focus:ring-[var(--gold)]/15 transition-all resize-none"
                    />
                  </div>

                  {/* Analyze button */}
                  <button
                    onClick={onAnalyze}
                    disabled={loading}
                    className="group relative w-full flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] text-white px-6 py-4 text-sm font-semibold shadow-gold-glow hover:scale-[1.02] transition-transform disabled:opacity-60 disabled:hover:scale-100"
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:translate-x-full transition-transform duration-700" />
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin relative z-10" />
                        <span className="relative z-10">Analyzing your features…</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 relative z-10" />
                        <span className="relative z-10">Get My AI Consultation</span>
                      </>
                    )}
                  </button>

                  {loading && (
                    <div className="text-center text-xs text-[var(--deep-plum)]/55">
                      Our AI is analyzing your features, skin tone, and preferences…
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Result banner */}
                  <div className="rounded-2xl bg-gradient-to-br from-[var(--gold)]/10 to-[var(--rose-gold)]/10 border border-[var(--gold)]/25 p-4 flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[var(--gold)] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-[var(--deep-plum)]">Your personalized consultation is ready!</p>
                      <p className="text-xs text-[var(--deep-plum)]/65 mt-0.5">
                        Based on {occasion !== "everyday" ? `your ${occasion} look` : "everyday glam"}{image ? " + photo analysis" : ""}.
                      </p>
                    </div>
                  </div>

                  {/* Markdown result — light theme */}
                  <div className="prose prose-sm max-w-none text-[var(--deep-plum)]/85 leading-relaxed
                                [&_h2]:font-display [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-[var(--rose-gold)] [&_h2]:mt-4 [&_h2]:mb-1.5 [&_h2]:flex [&_h2]:items-center [&_h2]:gap-2
                                [&_p]:my-2 [&_p]:text-sm [&_p]:text-[var(--deep-plum)]/80">
                    <ReactMarkdown>{result}</ReactMarkdown>
                  </div>

                  {/* CTA */}
                  <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t border-[var(--gold)]/15">
                    <button
                      onClick={() => {
                        closeConsultation();
                        openBooking();
                      }}
                      className="group relative flex-1 flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] text-white px-6 py-3 text-sm font-semibold shadow-gold-glow"
                    >
                      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:translate-x-full transition-transform duration-700" />
                      <Calendar className="h-4 w-4 relative z-10" />
                      <span className="relative z-10">Book Recommended Services</span>
                    </button>
                    <button
                      onClick={reset}
                      className="flex items-center justify-center gap-2 rounded-full bg-[var(--cream)] border border-[var(--gold)]/25 text-[var(--deep-plum)] px-6 py-3 text-sm hover:bg-[var(--soft-pink)]/40 transition-colors"
                    >
                      <RefreshCw className="h-4 w-4" /> New Consultation
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
