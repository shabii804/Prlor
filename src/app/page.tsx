"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { LoadingScreen } from "@/components/nisho/loading-screen";
import { Navbar, SmartSearch } from "@/components/nisho/navbar";
import { HeroSection } from "@/components/nisho/hero-section";
import { AboutSection } from "@/components/nisho/about-section";
import { ServicesSection } from "@/components/nisho/services-section";
import { PackagesSection } from "@/components/nisho/packages-section";
import { BeforeAfterSection } from "@/components/nisho/before-after-section";
import { ReviewsSection } from "@/components/nisho/reviews-section";
import { FinalCTA } from "@/components/nisho/final-cta";
import { Footer } from "@/components/nisho/footer";

const LuxuryCursor = dynamic(
  () => import("@/components/nisho/luxury-cursor").then((mod) => mod.LuxuryCursor),
  { ssr: false, loading: () => null }
);
const BookingModal = dynamic(
  () => import("@/components/nisho/booking-modal").then((mod) => mod.BookingModal),
  { ssr: false, loading: () => null }
);
const ServiceDetailModal = dynamic(
  () => import("@/components/nisho/service-detail-modal").then((mod) => mod.ServiceDetailModal),
  { ssr: false, loading: () => null }
);
const ConsultationModal = dynamic(
  () => import("@/components/nisho/consultation-modal").then((mod) => mod.ConsultationModal),
  { ssr: false, loading: () => null }
);
const AuthModal = dynamic(
  () => import("@/components/nisho/auth-modal").then((mod) => mod.AuthModal),
  { ssr: false, loading: () => null }
);
const ChatbotWidget = dynamic(
  () => import("@/components/nisho/chatbot-widget").then((mod) => mod.ChatbotWidget),
  { ssr: false, loading: () => null }
);
const BackToTop = dynamic(
  () => import("@/components/nisho/back-to-top").then((mod) => mod.BackToTop),
  { ssr: false, loading: () => null }
);
const AdminDashboard = dynamic(
  () => import("@/components/nisho/admin-dashboard").then((mod) => mod.AdminDashboard),
  { ssr: false, loading: () => null }
);
const CustomerDashboard = dynamic(
  () => import("@/components/nisho/customer-dashboard").then((mod) => mod.CustomerDashboard),
  { ssr: false, loading: () => null }
);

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
      <BookingModal />
      <ServiceDetailModal />
      <ConsultationModal />
      <SmartSearch />
      <AdminDashboard />
      <CustomerDashboard />
    </>
  );
}
