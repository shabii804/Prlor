"use client";

import { useEffect } from "react";
import { LoadingScreen } from "@/components/nisho/loading-screen";
import { LuxuryCursor } from "@/components/nisho/luxury-cursor";
import { Navbar, SmartSearch } from "@/components/nisho/navbar";
import { HeroSection } from "@/components/nisho/hero-section";
import { AboutSection } from "@/components/nisho/about-section";
import { ServicesSection } from "@/components/nisho/services-section";
import { PackagesSection } from "@/components/nisho/packages-section";
import { BeforeAfterSection } from "@/components/nisho/before-after-section";
import { ReviewsSection } from "@/components/nisho/reviews-section";
import { FinalCTA } from "@/components/nisho/final-cta";
import { Footer } from "@/components/nisho/footer";
import { BookingModal } from "@/components/nisho/booking-modal";
import { ServiceDetailModal } from "@/components/nisho/service-detail-modal";
import { ConsultationModal } from "@/components/nisho/consultation-modal";
import { AuthModal } from "@/components/nisho/auth-modal";
import { AdminAuthModal } from "@/components/nisho/admin-auth-modal";
import { AdminDeniedModal } from "@/components/nisho/admin-denied-modal";
import { ChatbotWidget } from "@/components/nisho/chatbot-widget";
import { BackToTop } from "@/components/nisho/back-to-top";
import { AdminDashboard } from "@/components/nisho/admin-dashboard";
import { CustomerDashboard } from "@/components/nisho/customer-dashboard";

export default function Home() {
  // Lock body scroll while loading screen is visible
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      document.body.style.overflow = "";
    }, 2300);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <>
      <LoadingScreen />
      <LuxuryCursor />

      {/* Standalone dark glass navbar — does not overlap hero */}
      <Navbar />

      {/* Main landing page */}
      <main className="min-h-screen flex flex-col bg-white">
        <HeroSection />
        <AboutSection />
        <ServicesSection />
        <PackagesSection />
        <BeforeAfterSection />
        <ReviewsSection />
        <FinalCTA />
        <Footer />
      </main>

      {/* Floating UI */}
      <ChatbotWidget />
      <BackToTop />

      {/* Modal overlays */}
      <AuthModal />
      <AdminAuthModal />
      <AdminDeniedModal />
      <BookingModal />
      <ServiceDetailModal />
      <ConsultationModal />
      <SmartSearch />
      <AdminDashboard />
      <CustomerDashboard />
    </>
  );
}
