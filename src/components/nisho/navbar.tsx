"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Menu, X, Calendar, Shield, User, Phone, Sparkles } from "lucide-react";
import { useUI } from "@/lib/ui-store";
import { useAuth } from "@/lib/auth-store";
import { useLogo } from "@/lib/logo-store";
import { useServices } from "@/lib/services-store";
import { usePackages } from "@/lib/packages-store";
import { useStaff } from "@/lib/staff-store";
import { CustomerNotifBell } from "./customer-notif-bell";
import { AdminNotifBell } from "./admin-notif-bell";

const NAV_LINKS = [
  { label: "Home", href: "#top" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Packages", href: "#packages" },
  { label: "Before/After", href: "#transformation" },
  { label: "Reviews", href: "#reviews" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("top");
  const { openBooking, openSearch, openAuth, openAdminAuth, setMobileMenu, mobileMenuOpen, openAdmin, openCustomer, showAdminDenied } = useUI();
  const currentUser = useAuth((s) => s.currentUser);
  const logoStyle = useLogo((s) => s.style);

  // Customer: if logged in → open customer dashboard. If not → open customer auth modal.
  const handleAccountClick = () => {
    if (currentUser && !currentUser.isAdmin) openCustomer();
    else if (currentUser?.isAdmin) {
      // Admin shouldn't use customer area — redirect to admin dashboard
      openAdmin();
    }
    else openAuth("login");
  };

  // Admin: if admin logged in → open admin dashboard. If not → open SEPARATE admin auth modal.
  const handleAdminClick = () => {
    if (currentUser?.isAdmin) openAdmin();
    else openAdminAuth(); // Opens separate admin login — NOT the customer auth
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      const sections = ["top", ...NAV_LINKS.slice(1).map((l) => l.href.replace("#", ""))];
      const scrollPos = window.scrollY + window.innerHeight * 0.35;
      let current = "top";
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) current = id;
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  const handleNavClick = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      const top = el.offsetTop - 90;
      window.scrollTo({ top, behavior: "smooth" });
    }
    setMobileMenu(false);
  };

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-[#0a0a0a]/95 backdrop-blur-xl shadow-lg shadow-black/10 border-b border-[var(--gold)]/25"
            : "bg-[#0a0a0a]/85 backdrop-blur-md border-b border-white/5"
        }`}
        style={{ height: 76 }}
      >
        <div className="mx-auto max-w-7xl h-full px-4 md:px-8 flex items-center justify-between gap-4">
          {/* Logo — uses logo store for font/color/style */}
          <a href="#top" onClick={handleNavClick("#top")} className="group flex flex-col leading-none">
            <span
              style={{
                fontFamily: logoStyle.fontFamily,
                color: logoStyle.color,
                fontSize: logoStyle.fontSize,
                letterSpacing: logoStyle.letterSpacing,
                fontStyle: logoStyle.italic ? "italic" : "normal",
              }}
              className="font-bold tracking-wide transition-transform group-hover:scale-105"
            >
              {logoStyle.text}
            </span>
            <span className="font-serif-lux text-[9px] md:text-[10px] tracking-[0.5em] text-white/55 mt-0.5">
              {logoStyle.subtitle}
            </span>
          </a>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const id = link.href.replace("#", "");
              const active = activeSection === id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={handleNavClick(link.href)}
                  className={`relative px-4 py-2 text-sm font-medium transition-colors duration-300 ${active ? "text-[var(--gold)]" : "text-white/75 hover:text-[var(--gold)]"}`}
                >
                  {link.label}
                  <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] bg-[var(--gold)] transition-all duration-300 rounded-full ${active ? "w-2/3 opacity-100 shadow-[0_0_8px_rgba(201,169,97,0.6)]" : "w-0 opacity-0"}`} />
                </a>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <button onClick={openSearch} aria-label="Search" className="flex h-10 w-10 items-center justify-center rounded-full text-white/75 hover:text-[var(--gold)] hover:bg-white/10 transition-all">
              <Search className="h-[18px] w-[18px]" />
            </button>

            {/* Notification bell — admin sees customer activity, customer sees admin announcements */}
            {currentUser?.isAdmin && <AdminNotifBell />}
            {currentUser && !currentUser.isAdmin && <CustomerNotifBell />}

            {/* Customer dashboard / Login */}
            <button
              onClick={handleAccountClick}
              aria-label={currentUser ? "My account" : "Log in"}
              className="hidden md:flex h-10 w-10 items-center justify-center rounded-full text-white/75 hover:text-[var(--gold)] hover:bg-white/10 transition-all relative"
            >
              {currentUser ? (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] text-[11px] font-bold text-white">
                  {currentUser.name.charAt(0).toUpperCase()}
                </span>
              ) : (
                <User className="h-[18px] w-[18px]" />
              )}
            </button>

            {/* Admin — locked to admin users only */}
            <button
              onClick={handleAdminClick}
              aria-label="Admin"
              className="hidden md:flex h-10 w-10 items-center justify-center rounded-full text-white/75 hover:text-[var(--gold)] hover:bg-white/10 transition-all"
            >
              <Shield className="h-[18px] w-[18px]" />
            </button>

            {/* Book Now */}
            <button
              onClick={() => openBooking()}
              className="group relative hidden md:inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-6 py-2.5 text-sm font-semibold shadow-md transition-transform hover:scale-105"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:translate-x-full transition-transform duration-700" />
              <Calendar className="h-4 w-4 relative z-10" />
              <span className="relative z-10">Book Now</span>
            </button>

            {/* Mobile menu */}
            <button
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10 transition-all"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Spacer */}
      <div style={{ height: 76 }} aria-hidden="true" />

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileMenu(false)}
              className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 30 }}
              className="fixed top-0 right-0 bottom-0 z-[65] w-[85%] max-w-sm bg-[#0a0a0a] border-l border-[var(--gold)]/20 lg:hidden flex flex-col"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                <div className="flex flex-col leading-none">
                  <span
                    style={{
                      fontFamily: logoStyle.fontFamily,
                      color: logoStyle.color,
                      fontSize: "1.5rem",
                      fontStyle: logoStyle.italic ? "italic" : "normal",
                    }}
                    className="font-bold"
                  >
                    {logoStyle.text}
                  </span>
                  <span className="font-serif-lux text-[10px] tracking-[0.4em] text-white/55 mt-0.5">{logoStyle.subtitle}</span>
                </div>
                <button onClick={() => setMobileMenu(false)} aria-label="Close menu" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white hover:border-[var(--gold)]/50 hover:text-[var(--gold)] transition-all">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-3 py-4">
                {NAV_LINKS.map((link, i) => {
                  const id = link.href.replace("#", "");
                  const active = activeSection === id;
                  return (
                    <motion.a
                      key={link.href} href={link.href} onClick={handleNavClick(link.href)}
                      initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                      className={`flex items-center justify-between rounded-2xl px-4 py-3.5 mb-1 text-base font-medium transition-all ${active ? "bg-gradient-to-r from-[var(--gold)]/15 to-transparent text-[var(--gold)] border-l-2 border-[var(--gold)]" : "text-white/80 hover:bg-white/5 hover:text-[var(--gold)]"}`}
                    >
                      {link.label}
                      {active && <Sparkles className="h-4 w-4" />}
                    </motion.a>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-white/10 space-y-2.5">
                <button
                  onClick={() => { setMobileMenu(false); handleAdminClick(); }}
                  className="group relative w-full flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-white px-6 py-4 text-base font-semibold shadow-md"
                >
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:translate-x-full transition-transform duration-700" />
                  <Calendar className="h-5 w-5 relative z-10" />
                  <span className="relative z-10">Book Appointment</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { setMobileMenu(false); handleAccountClick(); }}
                    className="flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-3 text-sm text-white hover:border-[var(--gold)]/40 hover:text-[var(--gold)] transition-all"
                  >
                    {currentUser ? (
                      <><span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] text-[10px] font-bold text-white">{currentUser.name.charAt(0).toUpperCase()}</span> My Account</>
                    ) : (
                      <><User className="h-4 w-4" /> Log In</>
                    )}
                  </button>
                  <button
                    onClick={() => { setMobileMenu(false); handleAdminClick(); }}
                    className="flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-3 text-sm text-white hover:border-[var(--gold)]/40 hover:text-[var(--gold)] transition-all"
                  >
                    <Shield className="h-4 w-4" /> Admin
                  </button>
                </div>
                <a href="tel:+923001234567" className="flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-3 text-sm text-white hover:border-[var(--gold)]/40 hover:text-[var(--gold)] transition-all">
                  <Phone className="h-4 w-4" /> +92 300 1234567
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

// ============================================================================
/** Smart search command palette */
export function SmartSearch() {
  const { searchOpen, closeSearch, openDetail } = useUI();
  const [query, setQuery] = useState("");

  // Live store data — reflects admin edits (visibility, reordering, renames).
  const allServices = useServices((s) => s.services);
  const allPackages = usePackages((s) => s.packages);
  const allStaff = useStaff((s) => s.staff);

  const items = useMemo(() => {
    const services = [...allServices].filter((s) => s.visible).sort((a, b) => a.order - b.order);
    const packages = [...allPackages].filter((p) => p.visible).sort((a, b) => a.order - b.order);
    const staff = [...allStaff].filter((s) => s.visible).sort((a, b) => a.order - b.order);
    return [
      ...services.map((s) => ({ type: "Service" as const, title: s.name, sub: `${s.category} · PKR ${s.price.toLocaleString()}`, id: s.id, icon: s.icon })),
      ...packages.map((p) => ({ type: "Package" as const, title: p.name, sub: `PKR ${p.price.toLocaleString()} · ${p.duration}`, id: p.id, icon: "🎁" })),
      ...staff.map((s) => ({ type: "Artist" as const, title: s.name, sub: s.role, id: s.id, icon: "👤" })),
    ];
  }, [allServices, allPackages, allStaff]);

  const filtered = query
    ? items.filter((it) => it.title.toLowerCase().includes(query.toLowerCase()) || it.sub.toLowerCase().includes(query.toLowerCase()))
    : items.slice(0, 8);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); useUI.getState().openSearch(); }
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeSearch]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={closeSearch}
          className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
        >
          <motion.div
            initial={{ scale: 0.95, y: -10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: -10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-white border border-[var(--gold)]/25 shadow-deep overflow-hidden"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--gold)]/15">
              <Search className="h-5 w-5 text-[var(--gold)]" />
              <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search services, packages, artists…" className="flex-1 bg-transparent text-[var(--deep-plum)] placeholder:text-[var(--deep-plum)]/40 outline-none text-base" />
              <kbd className="rounded bg-[var(--cream)] px-2 py-0.5 text-[10px] text-[var(--deep-plum)]/60 font-mono">ESC</kbd>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center text-[var(--deep-plum)]/50 text-sm">No results for &quot;{query}&quot;</div>
              ) : (
                filtered.map((item) => (
                  <button
                    key={`${item.type}-${item.id}`}
                    onClick={() => { if (item.type === "Service" || item.type === "Package") openDetail(item.id); closeSearch(); }}
                    className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-[var(--cream)] transition-colors"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--gold)]/15 text-xl">{item.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-[var(--deep-plum)] truncate">{item.title}</div>
                      <div className="text-xs text-[var(--deep-plum)]/55 truncate">{item.sub}</div>
                    </div>
                    <span className="rounded-full bg-[var(--gold)]/10 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[var(--gold)]">{item.type}</span>
                  </button>
                ))
              )}
            </div>
            <div className="px-4 py-3 border-t border-[var(--gold)]/15 flex items-center justify-between text-[11px] text-[var(--deep-plum)]/50 bg-[var(--cream)]/40">
              <span>Smart search across services, packages &amp; artists</span>
              <span className="flex items-center gap-1"><Sparkles className="h-3 w-3" /> Nisho AI</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
