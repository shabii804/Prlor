"use client";

import { useState } from "react";
import {
  Instagram, Facebook, Youtube, Mail, Phone, MapPin, Clock, Send,
  MessageCircle, Sparkles, Heart, ArrowUpRight,
} from "lucide-react";
import { salonInfo } from "@/lib/salon-data";
import { useSettings } from "@/lib/settings-store";
import { useUI } from "@/lib/ui-store";
import { useLogo } from "@/lib/logo-store";
import { useToast } from "@/hooks/use-toast";

// TikTok icon (lucide doesn't have one — custom SVG)
function TikTokIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
    </svg>
  );
}

const QUICK_LINKS = [
  { label: "Services", href: "#services" },
  { label: "Packages", href: "#packages" },
  { label: "Before & After", href: "#transformation" },
  { label: "Bridal Portfolio", href: "#bridal" },
  { label: "Reviews", href: "#reviews" },
  { label: "My Account", href: "#", action: "customer" as const },
  { label: "Admin", href: "#", action: "admin" as const },
];

const IG_FEED = [
  "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1607602132700-068258431c6c?w=300&h=300&fit=crop",
  "https://images.unsplash.com/photo-1610030469983-981550a3f8a5?w=300&h=300&fit=crop",
];

export function Footer() {
  const [email, setEmail] = useState("");
  const { toast } = useToast();
  const { openAdmin, openCustomer, openBooking } = useUI();
  const logoStyle = useLogo((s) => s.style);
  const settings = useSettings((s) => s.settings);
  // Merge store settings on top of static seed so any admin overrides win
  // (e.g. edited address, phone, social handles, hours, mapUrl).
  const salon = { ...salonInfo, ...settings };

  const SOCIALS = [
    { name: "Instagram", icon: Instagram, href: `https://instagram.com/${salon.social.instagram.replace("@", "")}`, color: "hover:bg-pink-500 hover:text-white" },
    { name: "Facebook", icon: Facebook, href: `https://facebook.com/${salon.social.facebook}`, color: "hover:bg-blue-600 hover:text-white" },
    { name: "TikTok", icon: TikTokIcon, href: `https://tiktok.com/${salon.social.tiktok}`, color: "hover:bg-black hover:text-white" },
    { name: "YouTube", icon: Youtube, href: salon.social.youtube ? `https://youtube.com/${salon.social.youtube.replace("@", "")}` : "https://youtube.com", color: "hover:bg-red-600 hover:text-white" },
    { name: "WhatsApp", icon: MessageCircle, href: `https://wa.me/${salon.whatsapp.replace(/[^0-9]/g, "")}`, color: "hover:bg-green-500 hover:text-white" },
  ];

  const onSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    toast({
      title: "Welcome to the inner circle 💖",
      description: "You'll receive exclusive offers and beauty tips weekly.",
    });
    setEmail("");
  };

  return (
    <footer id="contact" className="relative bg-gradient-to-b from-white to-[var(--cream)] pt-16 pb-8 border-t border-[var(--gold)]/15">
      {/* Top gold divider */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent" />

      <div className="mx-auto max-w-7xl px-4 md:px-8">
        {/* Main grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand + Newsletter */}
          <div>
            <div className="flex flex-col mb-4">
              <span
                style={{
                  fontFamily: logoStyle.fontFamily,
                  color: logoStyle.color,
                  fontSize: logoStyle.fontSize,
                  letterSpacing: logoStyle.letterSpacing,
                  fontStyle: logoStyle.italic ? "italic" : "normal",
                }}
                className="font-bold"
              >
                {logoStyle.text}
              </span>
              <span className="font-serif-lux text-xs tracking-[0.4em] text-[var(--gold)] mt-1">{logoStyle.subtitle}</span>
            </div>
            <p className="text-sm text-[var(--deep-plum)]/70 mb-5 leading-relaxed">
              {settings.name}&apos;s first AI-powered luxury beauty salon. Where artistry meets intelligence, and every visit becomes a memory.
            </p>

            {/* Newsletter */}
            <form onSubmit={onSubscribe} className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email for exclusive offers"
                className="w-full rounded-full bg-white border border-[var(--gold)]/25 pl-4 pr-12 py-3 text-sm text-[var(--deep-plum)] placeholder:text-[var(--deep-plum)]/40 outline-none focus:border-[var(--gold)]/60 focus:ring-2 focus:ring-[var(--gold)]/15 transition-all"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] text-white hover:scale-105 transition-transform"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[var(--deep-plum)] mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((l) => (
                <li key={l.label}>
                  {l.action === "customer" ? (
                    <button onClick={openCustomer} className="text-sm text-[var(--deep-plum)]/70 hover:text-[var(--rose-gold)] hover:translate-x-1 transition-all inline-flex items-center gap-1">
                      {l.label}
                    </button>
                  ) : l.action === "admin" ? (
                    <button onClick={openAdmin} className="text-sm text-[var(--deep-plum)]/70 hover:text-[var(--rose-gold)] hover:translate-x-1 transition-all inline-flex items-center gap-1">
                      {l.label}
                    </button>
                  ) : (
                    <a href={l.href} className="text-sm text-[var(--deep-plum)]/70 hover:text-[var(--rose-gold)] hover:translate-x-1 transition-all inline-flex items-center gap-1 group">
                      {l.label}
                      <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + Hours */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[var(--deep-plum)] mb-4">Get in Touch</h4>
            <ul className="space-y-3 text-sm text-[var(--deep-plum)]/75">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 mt-0.5 text-[var(--gold)] shrink-0" />
                <span>{salon.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[var(--gold)] shrink-0" />
                <a href={`tel:${salon.phone}`} className="hover:text-[var(--rose-gold)] transition-colors">{salon.phone}</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[var(--gold)] shrink-0" />
                <a href={`mailto:${salon.email}`} className="hover:text-[var(--rose-gold)] transition-colors">{salon.email}</a>
              </li>
            </ul>

            <h4 className="font-display text-base font-semibold text-[var(--deep-plum)] mt-6 mb-2">Working Hours</h4>
            <ul className="space-y-1.5 text-xs text-[var(--deep-plum)]/70">
              {salon.hours.map((h) => (
                <li key={h.day} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-[var(--gold)]" /> {h.day}
                  </span>
                  <span className="text-right">{h.time}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* IG Feed */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[var(--deep-plum)] mb-4">@{salon.social.instagram.replace("@", "")}</h4>
            <div className="grid grid-cols-3 gap-2">
              {IG_FEED.map((src, i) => (
                <a
                  key={i}
                  href={`https://instagram.com/${salon.social.instagram.replace("@", "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="relative aspect-square rounded-lg overflow-hidden group"
                >
                  <img src={src} alt={`Instagram post ${i + 1}`} className="absolute inset-0 h-full w-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <Instagram className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </a>
              ))}
            </div>
            <a
              href={`https://instagram.com/${salon.social.instagram.replace("@", "")}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-xs text-[var(--deep-plum)]/70 hover:text-[var(--rose-gold)] transition-colors"
            >
              <Instagram className="h-4 w-4" /> Follow us · 245K followers
            </a>
          </div>
        </div>

        {/* Social icons row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 py-6 border-t border-[var(--gold)]/15">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-[var(--deep-plum)]/60">Follow us:</span>
            <div className="flex gap-2">
              {SOCIALS.map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.name}
                    className={`flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[var(--gold)]/20 text-[var(--deep-plum)]/70 hover:scale-110 hover:border-transparent transition-all duration-300 ${s.color}`}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Book button */}
          <button
            onClick={() => openBooking()}
            className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] text-white px-6 py-3 text-sm font-semibold shadow-gold-glow hover:scale-105 transition-transform"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:translate-x-full transition-transform duration-700" />
            <MessageCircle className="h-4 w-4 relative z-10" />
            <span className="relative z-10">Book on WhatsApp</span>
          </button>
        </div>

        {/* Bottom copyright */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 pt-6 border-t border-[var(--gold)]/15 text-xs text-[var(--deep-plum)]/55">
          <p>© {new Date().getFullYear()} {settings.name} AI. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Crafted with <Heart className="h-3 w-3 text-[var(--rose-gold)] fill-[var(--rose-gold)]" /> in Lahore, Pakistan
            <Sparkles className="h-3 w-3 text-[var(--gold)]" />
          </p>
        </div>
      </div>
    </footer>
  );
}
