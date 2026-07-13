"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-store";
import { useUI } from "@/lib/ui-store";
import { AdminDashboard } from "@/components/nisho/admin-dashboard";

export default function AdminDashboardPage() {
  const router = useRouter();
  const currentUser = useAuth((s) => s.currentUser);
  const openAdmin = useUI((s) => s.openAdmin);

  // Protect this route — only admins can access
  useEffect(() => {
    if (!currentUser) {
      router.replace("/admin");
    } else if (!currentUser.isAdmin) {
      router.replace("/");
    } else {
      // Set dashboard view so AdminDashboard component renders
      openAdmin();
    }
  }, [currentUser, router, openAdmin]);

  if (!currentUser?.isAdmin) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-cream/60 text-sm">Redirecting…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <AdminDashboard />
    </div>
  );
}
