# Nisho's Salon AI 2.0 — Supabase Migration Guide

This guide shows how to migrate the current localStorage-based stores to Supabase.

## Current Architecture

All data is managed by Zustand stores with `persist` middleware (localStorage):

| Store | File | localStorage Key |
|-------|------|------------------|
| Auth | `src/lib/auth-store.ts` | `nisho-auth` |
| Bookings | `src/lib/bookings-store.ts` | `nisho-bookings` |
| Services | `src/lib/services-store.ts` | `nisho-services` |
| Packages | `src/lib/packages-store.ts` | `nisho-packages` |
| Before/After | `src/lib/before-after-store.ts` | `nisho-before-after` |
| Staff | `src/lib/staff-store.ts` | `nisho-staff` |
| Gallery | `src/lib/gallery-store.ts` | `nisho-gallery` |
| Reviews | `src/lib/reviews-store.ts` | `nisho-reviews` |
| Customers | `src/lib/customers-store.ts` | `nisho-customers` |
| Settings | `src/lib/settings-store.ts` | `nisho-settings` |

## Migration Steps

### 1. Set up Supabase
1. Create a project at [supabase.com](https://supabase.com)
2. Open SQL Editor → paste `supabase-schema.sql` → Run
3. Copy your project URL + anon key from Settings → API

### 2. Install the Supabase client
```bash
bun add @supabase/supabase-js
```

### 3. Create environment variables
Create `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 4. Create the Supabase client
Create `src/lib/supabase.ts`:
```typescript
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Server-side client with service role (bypasses RLS — admin only)
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
```

### 5. Migrate each store

The store interfaces stay the same — only the persistence layer changes.
Replace `persist` middleware with Supabase queries.

**Example — Auth store:**
```typescript
// BEFORE (localStorage)
export const useAuth = create(persist((set, get) => ({
  signup: async ({ name, phone, email, password }) => {
    // ... hash + store in users array
  },
}), { name: "nisho-auth" }));

// AFTER (Supabase Auth)
export const useAuth = create((set) => ({
  currentUser: null,
  signup: async ({ name, phone, email, password }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, phone } },
    });
    if (error) return { ok: false, error: error.message };
    set({ currentUser: data.user });
    return { ok: true };
  },
  login: async (identifier, password) => {
    // If identifier is email:
    const { data, error } = await supabase.auth.signInWithPassword({
      email: identifier,
      password,
    });
    if (error) return { ok: false, error: error.message };
    set({ currentUser: data.user });
    return { ok: true };
  },
  logout: async () => {
    await supabase.auth.signOut();
    set({ currentUser: null });
  },
}));

// Listen to auth state changes
supabase.auth.onAuthStateChange((_event, session) => {
  useAuth.setState({ currentUser: session?.user ?? null });
});
```

**Example — Services store:**
```typescript
// BEFORE
export const useServices = create(persist((set, get) => ({
  services: SEED,
  addService: (s) => set((st) => ({ services: [...st.services, { ...s, id: `s-${Date.now()}`, order: st.services.length }] })),
  // ...
}), { name: "nisho-services" }));

// AFTER
export const useServices = create((set, get) => ({
  services: [],
  addService: async (s) => {
    const { data, error } = await supabase.from("services").insert({
      name: s.name, category: s.category, duration: s.duration,
      price: s.price, original_price: s.originalPrice,
      description: s.description, long_description: s.longDescription,
      icon: s.icon, image_url: s.image, included: s.included,
      is_trending: s.trending, is_premium: s.premium, is_visible: s.visible,
    }).select().single();
    if (!error) set((st) => ({ services: [...st.services, data] }));
  },
  // ...
  refresh: async () => {
    const { data } = await supabase.from("services").select("*").order("display_order");
    set({ services: data || [] });
  },
}));
```

### 6. Real-time subscriptions (optional)

For instant updates across devices, use Supabase Realtime:
```typescript
useEffect(() => {
  const channel = supabase
    .channel("services-changes")
    .on("postgres_changes", { event: "*", schema: "public", table: "services" },
      () => useServices.getState().refresh())
    .subscribe();
  return () => { supabase.removeChannel(channel); };
}, []);
```

### 7. Make yourself admin

After signing up via the app, run this SQL in Supabase:
```sql
UPDATE public.profiles SET is_admin = TRUE WHERE email = 'your-email@example.com';
```

## Schema Overview

The SQL schema creates these tables:
- `profiles` — extends `auth.users` with name, phone, avatar, is_admin
- `services` — 12 fields including visible/order for admin control
- `packages` — 11 fields
- `staff` — 12 fields including availability enum
- `gallery` — 7 fields with category enum
- `before_after` — 9 fields
- `bookings` — 15 fields, linked to user_id + service_id + staff_id
- `reviews` — 11 fields, linked to user_id + booking_id + service_id
- `settings` — singleton (single row, id=1)
- `notifications` — auto-generated by triggers on bookings

All tables have:
- Row Level Security (RLS) policies
- Auto-updated `updated_at` triggers
- Indexes on commonly-queried fields
- Foreign key relationships with appropriate cascade rules

The `is_admin()` helper function checks if the current user is an admin, and is used in RLS policies to grant admin access to all data while restricting regular users to their own data.
