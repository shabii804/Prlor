"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  X, Clock, Star, Check, TrendingUp, Crown, Calendar, Heart, Share2,
  ChevronRight, ChevronLeft, Sparkles, ArrowRight,
} from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { useServices } from "@/lib/services-store";
import { usePackages } from "@/lib/packages-store";
import { useStaff } from "@/lib/staff-store";
import { useUI } from "@/lib/ui-store";
import { useToast } from "@/hooks/use-toast";

export function ServiceDetailModal() {
  const { detailServiceId, closeDetail, openBooking } = useUI();
  const { toast } = useToast();
  const [liked, setLiked] = useState(false);

  // Live store data — admin edits reflect instantly in the detail view.
  const allServices = useServices((s) => s.services);
  const allPackages = usePackages((s) => s.packages);
  const allStaff = useStaff((s) => s.staff);
  const services = useMemo(
    () => [...allServices].filter((s) => s.visible).sort((a, b) => a.order - b.order),
    [allServices]
  );
  const packages = useMemo(
    () => [...allPackages].filter((p) => p.visible).sort((a, b) => a.order - b.order),
    [allPackages]
  );
  const staff = useMemo(
    () => [...allStaff].filter((s) => s.visible).sort((a, b) => a.order - b.order),
    [allStaff]
  );

  // Look up the service (could be a service or a package)
  const service = services.find((s) => s.id === detailServiceId);
  const pkg = packages.find((p) => p.id === detailServiceId);
  const item = service || pkg;

  const open = !!item;
  const isPkg = !!pkg;

  // Related: same category (services only), or random packages
  const related = service
    ? services.filter((s) => s.category === service.category && s.id !== service.id).slice(0, 3)
    : packages.filter((p) => p.id !== pkg?.id).slice(0, 3);

  // Recommended artist (first matching specialization)
  const recommendedArtist = service
    ? staff.find(
        (s) =>
          s.availability !== "Off" &&
          s.specialization.some((sp) =>
            service.category === "Bridal"
              ? sp.toLowerCase().includes("bridal") || sp.toLowerCase().includes("mehndi")
              : service.category === "Hair"
              ? sp.toLowerCase().includes("hair") || sp.toLowerCase().includes("balayage") || sp.toLowerCase().includes("keratin")
              : service.category === "Facial"
              ? sp.toLowerCase().includes("facial") || sp.toLowerCase().includes("skin")
              : service.category === "Makeup"
              ? sp.toLowerCase().includes("makeup") || sp.toLowerCase().includes("glam")
              : service.category === "Nails"
              ? sp.toLowerCase().includes("nail")
              : true
          )
      ) || staff[0]
    : null;

  const handleBook = () => {
    closeDetail();
    openBooking({ serviceId: item?.id });
  };

  const handleShare = () => {
    const shareText = item && 'description' in item ? item.description : item?.name || '';
    if (navigator.share) {
      navigator.share({ title: item?.name, text: shareText }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      toast({ title: "Link copied!", description: "Share this service with friends 💖" });
    }
  };

  return (
    <AnimatePresence>
      {open && item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeDetail}
          className="fixed inset-0 z-[72] bg-[#1a0e15]/85 backdrop-blur-md flex items-start justify-center p-3 md:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 200, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-3xl bg-white shadow-deep overflow-hidden my-4"
          >
            {/* Hero gallery carousel with overlay + action bar + title */}
            <ServiceGallery
              service={service}
              item={item}
              liked={liked}
              setLiked={setLiked}
              handleShare={handleShare}
              closeDetail={closeDetail}
            />

            {/* Body — high contrast dark text on white */}
            <div className="p-6 md:p-8 bg-white">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: main content */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Long description */}
                  {service?.longDescription && (
                    <div>
                      <h3 className="font-display text-xl font-bold text-[var(--deep-plum)] mb-3">
                        About this service
                      </h3>
                      <p className="text-[var(--deep-plum)]/80 leading-relaxed text-base">
                        {service.longDescription}
                      </p>
                    </div>
                  )}

                  {pkg && (
                    <div>
                      <h3 className="font-display text-xl font-bold text-[var(--deep-plum)] mb-3">
                        Package overview
                      </h3>
                      <p className="text-[var(--deep-plum)]/80 leading-relaxed text-base">
                        A thoughtfully curated bundle combining our most-loved services. Save up to{" "}
                        {pkg.originalPrice
                          ? Math.round((1 - pkg.price / pkg.originalPrice) * 100)
                          : 25}
                        % compared to booking each service individually.
                      </p>
                    </div>
                  )}

                  {/* What's included */}
                  <div>
                    <h3 className="font-display text-xl font-bold text-[var(--deep-plum)] mb-3">
                      {isPkg ? "What's included" : "What's included"}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {("included" in item && item.included
                        ? item.included
                        : "features" in item
                        ? item.features
                        : []
                      ).map((f) => (
                        <div
                          key={f}
                          className="flex items-start gap-2.5 rounded-xl bg-[var(--cream)] border border-[var(--gold)]/15 px-3.5 py-2.5"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--rose-gold)] mt-0.5">
                            <Check className="h-3 w-3 text-white" />
                          </span>
                          <span className="text-sm text-[var(--deep-plum)]/85">{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Related services */}
                  {related.length > 0 && (
                    <div>
                      <h3 className="font-display text-xl font-bold text-[var(--deep-plum)] mb-3">
                        {isPkg ? "Other packages" : `More ${service?.category} services`}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {related.map((r) => (
                          <button
                            key={r.id}
                            onClick={() => useUI.getState().openDetail(r.id)}
                            className="group text-left rounded-2xl overflow-hidden border border-[var(--gold)]/15 hover:border-[var(--gold)]/40 hover:shadow-luxury transition-all"
                          >
                            <div className="aspect-[4/3] overflow-hidden">
                              <img
                                src={r.image}
                                alt={r.name}
                                className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                              />
                            </div>
                            <div className="p-3 bg-white">
                              <div className="text-sm font-semibold text-[var(--deep-plum)] truncate">
                                {r.name}
                              </div>
                              <div className="text-xs text-[var(--rose-gold)] font-medium mt-0.5">
                                Rs {r.price.toLocaleString()}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right: sticky booking card */}
                <aside className="lg:col-span-1">
                  <div className="lg:sticky lg:top-4 rounded-2xl bg-gradient-to-br from-[var(--cream)] to-[var(--soft-pink)]/30 border border-[var(--gold)]/25 p-5 shadow-luxury">
                    {/* Price */}
                    <div className="flex items-end justify-between mb-1">
                      <span className="text-xs uppercase tracking-wider text-[var(--deep-plum)]/60 font-semibold">
                        Price
                      </span>
                      {"originalPrice" in item && item.originalPrice && (
                        <span className="text-sm text-[var(--deep-plum)]/40 line-through">
                          Rs {item.originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <div className="font-display text-4xl font-bold text-gradient-gold">
                      Rs {item.price.toLocaleString()}
                    </div>
                    {"originalPrice" in item && item.originalPrice && (
                      <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-green-500/15 px-2 py-0.5 text-[10px] font-bold text-green-700">
                        <Sparkles className="h-3 w-3" />
                        Save Rs {(item.originalPrice - item.price).toLocaleString()}
                      </div>
                    )}

                    {/* Duration */}
                    <div className="mt-4 flex items-center justify-between text-sm border-t border-[var(--gold)]/15 pt-3">
                      <span className="text-[var(--deep-plum)]/60">Duration</span>
                      <span className="font-semibold text-[var(--deep-plum)] flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" /> {"duration" in item && item.duration}
                      </span>
                    </div>

                    {/* Category */}
                    {"category" in item && (
                      <div className="mt-2 flex items-center justify-between text-sm">
                        <span className="text-[var(--deep-plum)]/60">Category</span>
                        <span className="font-semibold text-[var(--deep-plum)]">{item.category}</span>
                      </div>
                    )}

                    {/* Recommended artist */}
                    {recommendedArtist && (
                      <div className="mt-4 pt-4 border-t border-[var(--gold)]/15">
                        <div className="text-xs uppercase tracking-wider text-[var(--deep-plum)]/60 font-semibold mb-2">
                          Recommended artist
                        </div>
                        <div className="flex items-center gap-2.5">
                          <img
                            src={recommendedArtist.image}
                            alt={recommendedArtist.name}
                            className="h-10 w-10 rounded-full object-cover border-2 border-[var(--gold)]/40"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-[var(--deep-plum)] truncate">
                              {recommendedArtist.name}
                            </div>
                            <div className="text-[11px] text-[var(--deep-plum)]/60 flex items-center gap-1">
                              <Star className="h-3 w-3 fill-[var(--gold)] text-[var(--gold)]" />
                              {recommendedArtist.rating} · {recommendedArtist.experience}y exp
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Book CTA */}
                    <button
                      onClick={handleBook}
                      className="mt-5 w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] text-white px-6 py-3.5 text-sm font-semibold shadow-gold-glow hover:scale-[1.02] transition-transform"
                    >
                      <Calendar className="h-4 w-4" /> Book This {isPkg ? "Package" : "Service"}
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    {/* Secondary actions */}
                    <button
                      onClick={() => {
                        closeDetail();
                        useUI.getState().openConsultation();
                      }}
                      className="mt-2 w-full flex items-center justify-center gap-2 rounded-full bg-white border border-[var(--gold)]/30 text-[var(--deep-plum)] px-6 py-3 text-sm font-medium hover:bg-[var(--cream)]"
                    >
                      <Sparkles className="h-4 w-4 text-[var(--gold)]" /> Get AI Consultation
                    </button>

                    {/* Trust badges */}
                    <div className="mt-5 pt-4 border-t border-[var(--gold)]/15 space-y-2">
                      {[
                        "Free cancellation up to 4 hours before",
                        "WhatsApp confirmation + reminders",
                        "100% authentic premium products",
                      ].map((t) => (
                        <div key={t} className="flex items-start gap-2 text-xs text-[var(--deep-plum)]/70">
                          <Check className="h-3.5 w-3.5 mt-0.5 shrink-0 text-green-600" />
                          {t}
                        </div>
                      ))}
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ============================================================================
// ServiceGallery — image/video carousel for service detail modal
// ============================================================================
function ServiceGallery({
  service,
  item,
  liked,
  setLiked,
  handleShare,
  closeDetail,
}: {
  service: any;
  item: any;
  liked: boolean;
  setLiked: (fn: (l: boolean) => boolean) => void;
  handleShare: () => void;
  closeDetail: () => void;
}) {
  const [galleryIdx, setGalleryIdx] = useState(0);

  // Build gallery: combine gallery array + main image (deduped)
  const galleryItems: string[] = useMemo(() => {
    const mainImg = ("image" in item && item.image) || service?.image || "";
    const gallery = (service?.gallery as string[]) || [];
    const all = [mainImg, ...gallery].filter(Boolean);
    // Dedupe
    return Array.from(new Set(all));
  }, [service, item]);

  const isVideo = (url: string) =>
    url.includes("data:video") || url.match(/\.(mp4|webm|ogg|mov)(\?|$)/i);

  const nextImg = () => setGalleryIdx((i) => (i + 1) % galleryItems.length);
  const prevImg = () => setGalleryIdx((i) => (i - 1 + galleryItems.length) % galleryItems.length);

  // Reset index when item changes (safe render-time check)
  const safeIdx = Math.min(galleryIdx, Math.max(0, galleryItems.length - 1));
  if (safeIdx !== galleryIdx) setGalleryIdx(safeIdx);

  return (
    <div className="relative aspect-[16/10] md:aspect-[16/8] overflow-hidden bg-[#0a0a0a]">
      {/* Current gallery item */}
      {galleryItems[galleryIdx] && (
        isVideo(galleryItems[galleryIdx]) ? (
          <video
            key={galleryItems[galleryIdx]}
            src={galleryItems[galleryIdx]}
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          <img
            key={galleryItems[galleryIdx]}
            src={galleryItems[galleryIdx]}
            alt={`${item.name} — image ${galleryIdx + 1}`}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />

      {/* Top action bar */}
      <div className="absolute top-4 inset-x-4 flex items-center justify-between z-10">
        <div className="flex gap-2 flex-wrap">
          {"category" in item && item.category && (
            <span className="rounded-full bg-white/20 backdrop-blur-md border border-white/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
              {item.category}
            </span>
          )}
          {"trending" in item && item.trending && (
            <span className="flex items-center gap-1 rounded-full bg-rose-500/90 px-3 py-1 text-[11px] font-semibold text-white">
              <TrendingUp className="h-3 w-3" /> Trending
            </span>
          )}
          {"premium" in item && item.premium && (
            <span className="flex items-center gap-1 rounded-full bg-[var(--gold)] px-3 py-1 text-[11px] font-semibold text-white">
              <Crown className="h-3 w-3" /> Premium
            </span>
          )}
          {"badge" in item && item.badge && (
            <span className="flex items-center gap-1 rounded-full bg-[var(--gold)] px-3 py-1 text-[11px] font-semibold text-white">
              <Crown className="h-3 w-3" /> {item.badge}
            </span>
          )}
          {/* Video badge */}
          {galleryItems[galleryIdx] && isVideo(galleryItems[galleryIdx]) && (
            <span className="rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-white">
              🎬 Video
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleShare}
            aria-label="Share"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white hover:bg-white/30 transition-colors"
          >
            <Share2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setLiked((l) => !l)}
            aria-label="Save"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white hover:bg-white/30 transition-colors"
          >
            <Heart className={`h-4 w-4 ${liked ? "fill-rose-500 text-rose-500" : ""}`} />
          </button>
          <button
            onClick={closeDetail}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white hover:bg-white/30 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Gallery navigation arrows (only if more than 1 item) */}
      {galleryItems.length > 1 && (
        <>
          <button
            onClick={prevImg}
            aria-label="Previous image"
            className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 backdrop-blur-md text-white hover:bg-black/70 transition-colors z-10"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={nextImg}
            aria-label="Next image"
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 backdrop-blur-md text-white hover:bg-black/70 transition-colors z-10"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Dots indicator */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {galleryItems.map((_, i) => (
              <button
                key={i}
                onClick={() => setGalleryIdx(i)}
                aria-label={`Go to image ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${i === galleryIdx ? "w-6 bg-[var(--gold)]" : "w-1.5 bg-white/40"}`}
              />
            ))}
          </div>

          {/* Counter */}
          <div className="absolute top-3 right-3 rounded-full bg-black/50 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-medium text-white z-10" style={{ marginRight: "120px" }}>
            {galleryIdx + 1} / {galleryItems.length}
          </div>
        </>
      )}

      {/* Bottom content on image */}
      <div className="absolute bottom-0 inset-x-0 p-6 md:p-8 z-10">
        <h2 className="font-display text-3xl md:text-5xl font-bold text-white mb-2 leading-tight">
          {item.name}
        </h2>
        {"tagline" in item && item.tagline && (
          <p className="font-serif-lux italic text-base md:text-lg text-white/90">
            {item.tagline}
          </p>
        )}
        {"description" in item && (
          <p className="font-serif-lux italic text-base md:text-lg text-white/90 max-w-2xl">
            {item.description}
          </p>
        )}

        {/* Quick stats */}
        <div className="mt-4 flex flex-wrap items-center gap-4 text-white/90">
          <div className="flex items-center gap-1.5 text-sm">
            <Clock className="h-4 w-4" />
            {"duration" in item && item.duration}
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <Star className="h-4 w-4 fill-[var(--gold)] text-[var(--gold)]" />
            4.9 (240+ reviews)
          </div>
        </div>
      </div>

      {/* Thumbnail strip (only if more than 1 item) */}
      {galleryItems.length > 1 && (
        <div className="absolute bottom-0 right-0 flex gap-1 p-3 z-20" style={{ marginBottom: "100px" }}>
          {galleryItems.slice(0, 6).map((url, i) => (
            <button
              key={i}
              onClick={() => setGalleryIdx(i)}
              className={`h-10 w-10 rounded-md overflow-hidden border-2 transition-all ${i === galleryIdx ? "border-[var(--gold)]" : "border-transparent opacity-50 hover:opacity-100"}`}
            >
              {isVideo(url) ? (
                <video src={url} className="h-full w-full object-cover" muted />
              ) : (
                <img src={url} alt={`Thumb ${i + 1}`} className="h-full w-full object-cover" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
