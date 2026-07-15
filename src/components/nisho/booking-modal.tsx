"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Check, ChevronRight, ChevronLeft, Calendar, Clock, User, Phone, Mail,
  MapPin, Sparkles, PartyPopper, Copy, CalendarCheck,
} from "lucide-react";
import { salonInfo } from "@/lib/salon-data";
import { useServices } from "@/lib/services-store";
import { usePackages } from "@/lib/packages-store";
import { useStaff } from "@/lib/staff-store";
import { useSettings } from "@/lib/settings-store";
import { useUI } from "@/lib/ui-store";
import { useToast } from "@/hooks/use-toast";
import { useBookings, type Booking } from "@/lib/bookings-store";
import { useAdminNotifications } from "@/lib/admin-notifications-store";

type Step = 0 | 1 | 2 | 3 | 4 | 5;
const STEPS = ["Service", "Artist", "Date", "Time", "Details", "Done"];

const TIME_SLOTS = [
  "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM",
  "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM",
  "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM",
];

export function BookingModal() {
  const { bookingOpen, closeBooking, bookingServiceId, bookingStaffId } = useUI();
  const addBooking = useBookings((s) => s.addBooking);

  // Remount inner component each time modal opens for clean state
  const [openKey, setOpenKey] = useState(0);
  const lastOpen = useRef(false);
  useEffect(() => {
    if (bookingOpen && !lastOpen.current) {
      setOpenKey((k) => k + 1);
    }
    lastOpen.current = bookingOpen;
  }, [bookingOpen]);

  return (
    <BookingModalInner
      key={openKey}
      open={bookingOpen}
      onClose={closeBooking}
      initialServiceId={bookingServiceId}
      initialStaffId={bookingStaffId}
      addBooking={addBooking}
    />
  );
}

function BookingModalInner({
  open,
  onClose,
  initialServiceId,
  initialStaffId,
  addBooking,
}: {
  open: boolean;
  onClose: () => void;
  initialServiceId?: string;
  initialStaffId?: string;
  addBooking: (b: Omit<Booking, "id" | "createdAt" | "status" | "appointmentNumber">) => Promise<Booking | null>;
}) {
  const { toast } = useToast();

  // Live store data — admin edits reflect instantly in the booking flow.
  const allServices = useServices((s) => s.services);
  const allPackages = usePackages((s) => s.packages);
  const allStaff = useStaff((s) => s.staff);
  const settings = useSettings((s) => s.settings);
  const salon = useMemo(() => ({ ...salonInfo, ...settings }), [settings]);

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

  const [step, setStep] = useState<Step>(initialStaffId ? 2 : initialServiceId ? 1 : 0);
  const [selServiceId, setSelServiceId] = useState<string | undefined>(initialServiceId);
  const [selStaffId, setSelStaffId] = useState<string | undefined>(initialStaffId);
  const [date, setDate] = useState<Date | undefined>();
  const [time, setTime] = useState<string | undefined>();
  const [details, setDetails] = useState({ name: "", phone: "", email: "", notes: "" });
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const normalizePhone = (value: string) => value.replace(/\D/g, "");
  const isValidPakistaniPhone = (value: string) => {
    const digits = normalizePhone(value);
    return /^(?:92|0)?3\d{9}$/.test(digits);
  };
  const isValidEmail = (value: string) =>
    !value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const phoneValid = isValidPakistaniPhone(details.phone);
  const emailValid = isValidEmail(details.email);

  // Lookup selected service (could be a Service or a Package). Falls back to
  // null when not found, e.g. if an admin removed it mid-flow.
  const selService = selServiceId
    ? services.find((s) => s.id === selServiceId) || packages.find((p) => p.id === selServiceId) || null
    : null;
  const selStaff = staff.find((s) => s.id === selStaffId);

  const canNext =
    (step === 0 && !!selServiceId) ||
    (step === 1 && !!selStaffId) ||
    (step === 2 && !!date) ||
    (step === 3 && !!time) ||
    (step === 4 && details.name.length > 1 && details.phone.length >= 10) ||
    step === 5;

  const next = async () => {
    if (!canNext) return;
    if (step === 4) {
      if (!date || isNaN(date.getTime()) || !time) {
        toast({
          title: "Invalid appointment",
          description: "Please pick a valid date and time before confirming.",
          variant: "destructive",
        });
        return;
      }

      if (submittingRef.current) return;

      submittingRef.current = true;
      setIsSubmitting(true);
      let booking: Booking | null = null;
      try {
        const bookingDate = date.toISOString();
        booking = await addBooking({
          serviceId: selServiceId || "",
          serviceName: selService?.name || "Service",
          servicePrice: selService?.price || 0,
          staffId: selStaffId,
          staffName: selStaff?.name,
          date: bookingDate,
          time: time || "",
          name: details.name,
          phone: details.phone,
          email: details.email,
          notes: details.notes,
        });

        if (!booking) {
          toast({
            title: "Booking failed",
            description: "Unable to save your appointment. Please try again.",
            variant: "destructive",
          });
          return;
        }

        setConfirmedBooking(booking);
      } finally {
        submittingRef.current = false;
        setIsSubmitting(false);
      }

      if (!booking) return;

      useAdminNotifications.getState().addNotification({
        type: "booking",
        title: "New booking received",
        message: `${details.name} booked ${selService?.name || "a service"} for ${date?.toLocaleDateString("en-PK", { month: "short", day: "numeric" })} at ${time}`,
        icon: "📅",
        metadata: { appointmentNumber: booking.appointmentNumber, service: selService?.name, customer: details.name },
      });
      toast({
        title: "Appointment booked! 🎉",
        description: `Confirmation #${booking.appointmentNumber} saved to Supabase.`,
      });
    }
    setStep((s) => Math.min(5, s + 1) as Step);
  };
  const prev = () => setStep((s) => Math.max(0, s - 1) as Step);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-start justify-center p-3 md:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-3xl bg-white border border-[var(--gold)]/25 shadow-deep my-6 overflow-hidden"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white/95 backdrop-blur-sm px-5 md:px-7 py-4 border-b border-[var(--gold)]/15">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] shadow-md">
                  <Calendar className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--deep-plum)]">Book Appointment</h2>
                  <p className="text-xs text-[var(--deep-plum)]/60">
                    Step {Math.min(step + 1, 6)} of {STEPS.length} · {STEPS[step]}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--cream)] text-[var(--deep-plum)]/70 hover:bg-[var(--soft-pink)] hover:text-[var(--gold)] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Progress bar */}
            <div className="px-5 md:px-7 pt-4">
              <div className="flex gap-1">
                {STEPS.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                      i <= step ? "bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)]" : "bg-[var(--soft-pink)]"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Step content */}
            <div className="p-5 md:p-7 max-h-[60vh] overflow-y-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* STEP 0 — Service */}
                  {step === 0 && (
                    <div>
                      <h3 className="font-display text-xl font-bold text-[var(--deep-plum)] mb-1">Choose Your Service</h3>
                      <p className="text-sm text-[var(--deep-plum)]/60 mb-4">Select from our signature services or premium packages.</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[44vh] overflow-y-auto pr-1">
                        {services.length === 0 && packages.length === 0 ? (
                          <div className="col-span-full text-center py-8 text-sm text-[var(--deep-plum)]/50">
                            No services available to book right now.
                          </div>
                        ) : [...services, ...packages.map((p) => ({ ...p, category: "Package" as const }))].map((s) => {
                          const sel = selServiceId === s.id;
                          return (
                            <button
                              key={s.id}
                              onClick={() => setSelServiceId(s.id)}
                              className={`flex items-center gap-3 rounded-2xl p-3 text-left transition-all border ${
                                sel
                                  ? "bg-[var(--gold)]/10 border-[var(--gold)] shadow-sm"
                                  : "bg-white border-[var(--soft-pink)] hover:border-[var(--gold)]/40 hover:bg-[var(--cream)]"
                              }`}
                            >
                              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--gold)]/15 text-xl shrink-0">
                                {"icon" in s ? s.icon : "🎁"}
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-semibold text-[var(--deep-plum)] truncate">{s.name}</div>
                                <div className="text-xs text-[var(--deep-plum)]/55 truncate">
                                  Rs {s.price.toLocaleString()} · {s.duration}
                                </div>
                              </div>
                              {sel && <Check className="h-4 w-4 text-[var(--gold)] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STEP 1 — Staff */}
                  {step === 1 && (
                    <div>
                      <h3 className="font-display text-xl font-bold text-[var(--deep-plum)] mb-1">Pick Your Artist</h3>
                      <p className="text-sm text-[var(--deep-plum)]/60 mb-4">Choose a preferred beautician or skip to auto-assign.</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {staff.length === 0 ? (
                          <div className="col-span-full text-center py-8 text-sm text-[var(--deep-plum)]/50">
                            No artists available right now.
                          </div>
                        ) : staff.map((s) => {
                          const sel = selStaffId === s.id;
                          const off = s.availability === "Off";
                          return (
                            <button
                              key={s.id}
                              disabled={off}
                              onClick={() => setSelStaffId(s.id)}
                              className={`flex items-center gap-3 rounded-2xl p-3 text-left transition-all border ${
                                sel
                                  ? "bg-[var(--gold)]/10 border-[var(--gold)] shadow-sm"
                                  : off
                                  ? "bg-[var(--cream)] border-[var(--soft-pink)] opacity-40 cursor-not-allowed"
                                  : "bg-white border-[var(--soft-pink)] hover:border-[var(--gold)]/40"
                              }`}
                            >
                              <img src={s.image} alt={s.name} className="h-12 w-12 rounded-full object-cover border-2 border-[var(--gold)]/30" />
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-semibold text-[var(--deep-plum)] truncate">{s.name}</div>
                                <div className="text-xs text-[var(--deep-plum)]/55 truncate">{s.role}</div>
                                <div className="text-[10px] mt-0.5 text-[var(--gold)]">★ {s.rating} · {s.reviews} reviews</div>
                              </div>
                              {sel && <Check className="h-4 w-4 text-[var(--gold)] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STEP 2 — Date */}
                  {step === 2 && (
                    <div>
                      <h3 className="font-display text-xl font-bold text-[var(--deep-plum)] mb-1">Select a Date</h3>
                      <p className="text-sm text-[var(--deep-plum)]/60 mb-4">Pick your preferred appointment date.</p>
                      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                        {Array.from({ length: 21 }).map((_, i) => {
                          const d = new Date();
                          d.setDate(d.getDate() + i + 1);
                          const sel = date?.toDateString() === d.toDateString();
                          const isSunday = d.getDay() === 0;
                          return (
                            <button
                              key={i}
                              onClick={() => setDate(d)}
                              disabled={isSunday}
                              className={`flex flex-col items-center justify-center rounded-2xl p-3 transition-all border aspect-square ${
                                sel
                                  ? "bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] border-transparent text-white shadow-md"
                                  : isSunday
                                  ? "bg-[var(--cream)] border-[var(--soft-pink)] text-[var(--deep-plum)]/30 cursor-not-allowed"
                                  : "bg-white border-[var(--soft-pink)] text-[var(--deep-plum)] hover:border-[var(--gold)]/50"
                              }`}
                            >
                              <span className="text-[10px] uppercase">{d.toLocaleDateString("en-US", { weekday: "short" })}</span>
                              <span className="text-lg font-bold">{d.getDate()}</span>
                              <span className="text-[10px]">{d.toLocaleDateString("en-US", { month: "short" })}</span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-4 flex items-center gap-2 text-xs text-[var(--deep-plum)]/55">
                        <span className="h-2 w-2 rounded-full bg-red-500" /> Sundays we rest. Book any other day.
                      </div>
                    </div>
                  )}

                  {/* STEP 3 — Time */}
                  {step === 3 && (
                    <div>
                      <h3 className="font-display text-xl font-bold text-[var(--deep-plum)] mb-1">Choose a Time Slot</h3>
                      <p className="text-sm text-[var(--deep-plum)]/60 mb-4">
                        Available slots for {date?.toLocaleDateString("en-PK", { weekday: "long", month: "short", day: "numeric" })}.
                      </p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {TIME_SLOTS.map((slot, i) => {
                          const sel = time === slot;
                          const taken = [1, 5, 7].includes(i);
                          return (
                            <button
                              key={slot}
                              disabled={taken}
                              onClick={() => setTime(slot)}
                              className={`rounded-xl px-3 py-3 text-sm font-medium transition-all border ${
                                sel
                                  ? "bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] border-transparent text-white shadow-md"
                                  : taken
                                  ? "bg-[var(--cream)] border-[var(--soft-pink)] text-[var(--deep-plum)]/30 cursor-not-allowed line-through"
                                  : "bg-white border-[var(--soft-pink)] text-[var(--deep-plum)] hover:border-[var(--gold)]/50"
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STEP 4 — Details */}
                  {step === 4 && (
                    <div>
                      <h3 className="font-display text-xl font-bold text-[var(--deep-plum)] mb-1">Your Details</h3>
                      <p className="text-sm text-[var(--deep-plum)]/60 mb-4">We&apos;ll save this booking to our system.</p>
                      <div className="space-y-3">
                        <div>
                          <label className="text-xs font-semibold text-[var(--deep-plum)]/70 mb-1.5 block uppercase tracking-wider">Full Name *</label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--deep-plum)]/40" />
                            <input
                              value={details.name}
                              onChange={(e) => setDetails({ ...details, name: e.target.value })}
                              placeholder="Aiman Ali"
                              className="w-full rounded-xl bg-[var(--cream)] border border-[var(--soft-pink)] pl-10 pr-4 py-3 text-sm text-[var(--deep-plum)] placeholder:text-[var(--deep-plum)]/40 outline-none focus:border-[var(--gold)]/60 focus:bg-white focus:ring-2 focus:ring-[var(--gold)]/15 transition-all"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-[var(--deep-plum)]/70 mb-1.5 block uppercase tracking-wider">Phone *</label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--deep-plum)]/40" />
                            <input
                              value={details.phone}
                              onChange={(e) => setDetails({ ...details, phone: e.target.value })}
                              placeholder="+92 300 1234567"
                              className={`w-full rounded-xl bg-[var(--cream)] border pl-10 pr-4 py-3 text-sm text-[var(--deep-plum)] placeholder:text-[var(--deep-plum)]/40 outline-none transition-all focus:bg-white focus:ring-2 ${
                                details.phone.length > 0 && !phoneValid
                                  ? "border-red-400 focus:border-red-400 focus:ring-red-200"
                                  : "border-[var(--soft-pink)] focus:border-[var(--gold)]/60 focus:ring-[var(--gold)]/15"
                              }`}
                              aria-invalid={details.phone.length > 0 && !phoneValid}
                              aria-describedby="booking-phone-help"
                            />
                          </div>
                          <p id="booking-phone-help" className={`mt-2 text-xs ${details.phone.length === 0 ? "text-[var(--deep-plum)]/50" : phoneValid ? "text-emerald-500" : "text-rose-400"}`}>
                            {details.phone.length === 0
                              ? "Enter your mobile number so we can confirm your appointment."
                              : phoneValid
                              ? "Phone number looks good."
                              : "Please enter a valid Pakistani mobile number, e.g. +92 300 1234567 or 03001234567."}
                          </p>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-[var(--deep-plum)]/70 mb-1.5 block uppercase tracking-wider">Email (optional)</label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--deep-plum)]/40" />
                            <input
                              value={details.email}
                              onChange={(e) => setDetails({ ...details, email: e.target.value })}
                              placeholder="you@example.com"
                              className={`w-full rounded-xl bg-[var(--cream)] border pl-10 pr-4 py-3 text-sm text-[var(--deep-plum)] placeholder:text-[var(--deep-plum)]/40 outline-none transition-all focus:bg-white focus:ring-2 ${
                                details.email.length > 0 && !emailValid
                                  ? "border-red-400 focus:border-red-400 focus:ring-red-200"
                                  : "border-[var(--soft-pink)] focus:border-[var(--gold)]/60 focus:ring-[var(--gold)]/15"
                              }`}
                              aria-invalid={details.email.length > 0 && !emailValid}
                              aria-describedby="booking-email-help"
                            />
                          </div>
                          {details.email.length > 0 && !emailValid ? (
                            <p id="booking-email-help" className="mt-2 text-xs text-rose-400">
                              Please enter a valid email address or leave this field blank.
                            </p>
                          ) : null}
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-[var(--deep-plum)]/70 mb-1.5 block uppercase tracking-wider">Special Requests (optional)</label>
                          <textarea
                            value={details.notes}
                            onChange={(e) => setDetails({ ...details, notes: e.target.value })}
                            placeholder="Any allergies, preferences, or specific looks you want?"
                            rows={3}
                            className="w-full rounded-xl bg-[var(--cream)] border border-[var(--soft-pink)] px-4 py-3 text-sm text-[var(--deep-plum)] placeholder:text-[var(--deep-plum)]/40 outline-none focus:border-[var(--gold)]/60 focus:bg-white focus:ring-2 focus:ring-[var(--gold)]/15 transition-all resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 5 — Success */}
                  {step === 5 && confirmedBooking && (
                    <div className="text-center py-4">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] shadow-md mb-4"
                      >
                        <PartyPopper className="h-10 w-10 text-white" />
                      </motion.div>
                      <h3 className="font-display text-2xl font-bold text-[var(--deep-plum)] mb-1">Appointment Confirmed!</h3>
                      <p className="text-sm text-[var(--deep-plum)]/60 mb-5">
                        We&apos;ve saved your booking, {details.name.split(" ")[0]}. See you soon! 💖
                      </p>

                      <div className="rounded-2xl bg-[var(--cream)] border border-[var(--gold)]/25 p-4 mb-4">
                        <div className="text-[10px] uppercase tracking-wider text-[var(--deep-plum)]/55 mb-1">Appointment Number</div>
                        <div className="flex items-center justify-center gap-2">
                          <span className="font-display text-2xl font-bold text-gradient-gold">{confirmedBooking.appointmentNumber}</span>
                          <button
                            onClick={() => {
                              navigator.clipboard?.writeText(confirmedBooking.appointmentNumber);
                              toast({ title: "Copied!", description: `Appointment # copied to clipboard.` });
                            }}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white border border-[var(--gold)]/25 text-[var(--deep-plum)]/70 hover:text-[var(--gold)]"
                            aria-label="Copy"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-left text-xs mb-5">
                        <div className="rounded-xl bg-[var(--cream)] p-3">
                          <div className="text-[var(--deep-plum)]/55 mb-0.5">Service</div>
                          <div className="text-[var(--deep-plum)] font-semibold">{confirmedBooking.serviceName}</div>
                        </div>
                        <div className="rounded-xl bg-[var(--cream)] p-3">
                          <div className="text-[var(--deep-plum)]/55 mb-0.5">Artist</div>
                          <div className="text-[var(--deep-plum)] font-semibold">{confirmedBooking.staffName}</div>
                        </div>
                        <div className="rounded-xl bg-[var(--cream)] p-3">
                          <div className="text-[var(--deep-plum)]/55 mb-0.5">Date</div>
                          <div className="text-[var(--deep-plum)] font-semibold">
                            {(() => {
                              try {
                                const d = new Date(confirmedBooking.date);
                                return isNaN(d.getTime())
                                  ? confirmedBooking.date || ""
                                  : d.toLocaleDateString("en-PK", { month: "short", day: "numeric" });
                              } catch {
                                return confirmedBooking.date || "";
                              }
                            })()}
                          </div>
                        </div>
                        <div className="rounded-xl bg-[var(--cream)] p-3">
                          <div className="text-[var(--deep-plum)]/55 mb-0.5">Time</div>
                          <div className="text-[var(--deep-plum)] font-semibold">{confirmedBooking.time}</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(salon.address)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-center gap-2 w-full rounded-full bg-[var(--deep-plum)] text-white px-6 py-3 text-sm font-semibold hover:bg-black transition-colors"
                        >
                          <MapPin className="h-4 w-4" /> Get Directions
                        </a>
                        <button
                          onClick={onClose}
                          className="flex items-center justify-center gap-2 w-full rounded-full text-[var(--deep-plum)]/60 px-6 py-2 text-xs hover:text-[var(--deep-plum)]"
                        >
                          <CalendarCheck className="h-3.5 w-3.5" /> Done
                        </button>
                      </div>

                      <p className="mt-4 text-[11px] text-[var(--deep-plum)]/45 flex items-center justify-center gap-1">
                        <Sparkles className="h-3 w-3 text-[var(--gold)]" /> Booking saved to Admin Panel
                      </p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer nav */}
            {step < 5 && (
              <div className="sticky bottom-0 flex items-center justify-between gap-3 bg-white/95 backdrop-blur-sm px-5 md:px-7 py-4 border-t border-[var(--gold)]/15">
                <button
                  onClick={prev}
                  disabled={step === 0}
                  className={`flex items-center gap-1 rounded-full px-4 py-2 text-sm transition-all ${
                    step === 0 ? "opacity-30 cursor-not-allowed" : "text-[var(--deep-plum)]/80 hover:text-[var(--deep-plum)]"
                  }`}
                >
                  <ChevronLeft className="h-4 w-4" /> Back
                </button>
                <div className="text-xs text-[var(--deep-plum)]/55 hidden sm:block">
                  {selService && <span>{selService.name} · Rs {selService.price.toLocaleString()}</span>}
                </div>
                <button
                  onClick={next}
                    disabled={!canNext || isSubmitting}
                  className={`flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${
                    canNext
                      ? "bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white shadow-md hover:scale-105"
                      : "bg-[var(--cream)] text-[var(--deep-plum)]/30 cursor-not-allowed"
                  }`}
                >
                    {isSubmitting ? "Saving..." : step === 4 ? "Confirm Booking" : "Continue"}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
