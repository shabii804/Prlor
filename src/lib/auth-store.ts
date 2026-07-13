import { create } from "zustand";
import { persist } from "zustand/middleware";

// ============================================================================
// Auth Store — Separate Customer & Admin Authentication
// ----------------------------------------------------------------------------
// Customer signup: name + email + phone + password → stays on website
// Customer login: email/phone + password → stays on website
// Admin login: email + password → redirects to /admin/dashboard
// ============================================================================

export type User = {
  id: string;
  name: string;
  phone: string;
  email: string;
  isAdmin: boolean;
  createdAt: string;
};

type StoredUser = User & { passwordHash: string };

interface AuthState {
  currentUser: User | null;
  users: StoredUser[];
  // Customer auth
  signup: (data: { name: string; phone: string; email: string; password: string }) => Promise<{ ok: boolean; error?: string }>;
  customerLogin: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  // Admin auth (completely separate)
  adminLogin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  createAdminAccount: (data: { name: string; email: string; phone: string; password: string }) => Promise<{ ok: boolean; error?: string }>;
  hasAdminAccount: () => boolean;
  // Shared
  logout: () => void;
  updateProfile: (patch: Partial<Pick<User, "name" | "phone" | "email">>) => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
}

async function hashPassword(password: string): Promise<string> {
  if (typeof window === "undefined") return password;
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "::nisho-salt-v2");
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Pre-seeded admin account for asha@gmail.com
const ADMIN_SEED = {
  email: "asha@gmail.com",
  name: "Asha",
  phone: "+92 300 0000000",
  password: "asha1234",
};

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: [],

      signup: async ({ name, phone, email, password }) => {
        const existing = get().users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() || u.phone.replace(/\s/g, "") === phone.replace(/\s/g, "")
        );
        if (existing) {
          return { ok: false, error: "An account with this email or phone already exists." };
        }
        const passwordHash = await hashPassword(password);
        const newUser: StoredUser = {
          id: `u-${Date.now()}`,
          name, phone, email, passwordHash,
          isAdmin: false,
          createdAt: new Date().toISOString(),
        };
        set((st) => ({
          users: [...st.users, newUser],
          currentUser: { id: newUser.id, name: newUser.name, phone: newUser.phone, email: newUser.email, isAdmin: false, createdAt: newUser.createdAt },
        }));
        // Auto-generate admin notification for new signup
        try {
          const { useAdminNotifications } = await import("./admin-notifications-store");
          useAdminNotifications.getState().addNotification({
            type: "signup",
            title: "New customer registered",
            message: `${name} just created an account (${email})`,
            icon: "👋",
            metadata: { userId: newUser.id, email },
          });
        } catch {}
        return { ok: true };
      },

      customerLogin: async (identifier, password) => {
        const passwordHash = await hashPassword(password);
        const user = get().users.find(
          (u) =>
            !u.isAdmin &&
            (u.email.toLowerCase() === identifier.toLowerCase() ||
              u.phone.replace(/\s/g, "") === identifier.replace(/\s/g, "")) &&
            u.passwordHash === passwordHash
        );
        if (!user) {
          return { ok: false, error: "Invalid credentials. Please check your email/phone and password." };
        }
        set({
          currentUser: { id: user.id, name: user.name, phone: user.phone, email: user.email, isAdmin: false, createdAt: user.createdAt },
        });
        return { ok: true };
      },

      adminLogin: async (email, password) => {
        const passwordHash = await hashPassword(password);
        const user = get().users.find(
          (u) => u.isAdmin && u.email.toLowerCase() === email.toLowerCase() && u.passwordHash === passwordHash
        );
        if (!user) {
          return { ok: false, error: "Invalid admin credentials. Access denied." };
        }
        set({
          currentUser: { id: user.id, name: user.name, phone: user.phone, email: user.email, isAdmin: true, createdAt: user.createdAt },
        });
        return { ok: true };
      },

      createAdminAccount: async ({ name, email, phone, password }) => {
        const existing = get().users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );
        if (existing) {
          return { ok: false, error: "An account with this email already exists." };
        }
        const passwordHash = await hashPassword(password);
        const newAdmin: StoredUser = {
          id: `admin-${Date.now()}`,
          name, phone, email, passwordHash,
          isAdmin: true,
          createdAt: new Date().toISOString(),
        };
        set((st) => ({
          users: [...st.users, newAdmin],
          currentUser: { id: newAdmin.id, name: newAdmin.name, phone: newAdmin.phone, email: newAdmin.email, isAdmin: true, createdAt: newAdmin.createdAt },
        }));
        return { ok: true };
      },

      hasAdminAccount: () => get().users.some((u) => u.isAdmin),

      logout: () => set({ currentUser: null }),

      updateProfile: (patch) => {
        const cur = get().currentUser;
        if (!cur) return;
        set((st) => ({
          currentUser: { ...cur, ...patch },
          users: st.users.map((u) => (u.id === cur.id ? { ...u, ...patch } : u)),
        }));
      },

      changePassword: async (currentPassword, newPassword) => {
        const cur = get().currentUser;
        if (!cur) return { ok: false, error: "Not logged in." };
        const currentHash = await hashPassword(currentPassword);
        const user = get().users.find((u) => u.id === cur.id && u.passwordHash === currentHash);
        if (!user) {
          return { ok: false, error: "Current password is incorrect." };
        }
        const newHash = await hashPassword(newPassword);
        set((st) => ({
          users: st.users.map((u) => (u.id === cur.id ? { ...u, passwordHash: newHash } : u)),
        }));
        return { ok: true };
      },
    }),
    {
      name: "nisho-auth-v2",
      // Seed admin account on rehydration
      onRehydrateStorage: () => {
        return async (state) => {
          if (!state) return;
          const exists = state.users.some(
            (u: StoredUser) => u.isAdmin && u.email.toLowerCase() === ADMIN_SEED.email.toLowerCase()
          );
          if (!exists) {
            const passwordHash = await hashPassword(ADMIN_SEED.password);
            const seededUser: StoredUser = {
              id: `admin-seeded-${Date.now()}`,
              name: ADMIN_SEED.name,
              phone: ADMIN_SEED.phone,
              email: ADMIN_SEED.email,
              passwordHash,
              isAdmin: true,
              createdAt: new Date().toISOString(),
            };
            state.users.push(seededUser);
          }
        };
      },
    }
  )
);