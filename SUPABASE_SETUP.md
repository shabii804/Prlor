# Nisho's Salon AI 2.0 — Supabase Setup Guide

## Quick Start (5 Steps)

### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com) → Sign up / Log in
2. Click "New Project" → Choose name "nisho-salon" → Set a database password
3. Wait ~2 minutes for the project to be created

### Step 2: Run the SQL Schema
1. In your Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click "New Query"
3. Open the file `supabase-schema.sql` from this project
4. Copy ALL the content → paste into the SQL editor
5. Click **Run** (green button)
6. You should see "Success. No rows returned." — the entire database is now created

### Step 3: Get Your API Keys
1. In Supabase dashboard, go to **Settings** → **API**
2. Copy these 3 values:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon public key** (a long JWT token)
   - **service_role key** (a long JWT token — keep secret!)

### Step 4: Configure Environment Variables
1. Copy `.env.example` to `.env.local` in the project root:
   ```bash
   cp .env.example .env.local
   ```
2. Open `.env.local` and paste your keys:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
   ```

### Step 5: Make Yourself Admin
1. Start the website: `bun run dev`
2. Open the website → click the **User icon** → **Create an account**
3. Fill in your name, email, phone, password → Submit
4. Go back to Supabase dashboard → **SQL Editor** → New Query
5. Run this SQL (replace with YOUR email):
   ```sql
   UPDATE public.profiles SET is_admin = TRUE WHERE email = 'your-email@example.com';
   ```
6. Now click the **Shield icon** → Admin Login → use your email + password
7. You're in the Admin Dashboard!

---

## What the SQL Schema Creates

### Tables (12 total):
| Table | Purpose | Rows Seeded |
|-------|---------|-------------|
| `profiles` | User accounts (extends Supabase Auth) | 0 (created on signup) |
| `services` | Salon services with gallery | 12 |
| `packages` | Service packages/bundles | 6 |
| `staff` | Team members/artists | 6 |
| `gallery` | Bridal portfolio images | 9 |
| `before_after` | Before/after transformation pairs | 3 |
| `bookings` | Customer appointments | 0 (created on booking) |
| `reviews` | Customer reviews | 5 (approved) |
| `settings` | Salon info (name, phone, hours, social) | 1 (singleton) |
| `admin_notifications` | Activity feed for admin | 3 |
| `customer_notifications` | Announcements for customers | 2 |
| `notification_reads` | Per-user read tracking | 0 |

### Security (Row Level Security):
- **Public** can read visible services, packages, staff, gallery, settings
- **Customers** can view/edit their own bookings and reviews
- **Admins** have full access to everything
- **Anyone** can create a booking (even without an account)
- Only **approved** reviews are visible to the public

### Auto-Triggers:
- New user signup → auto-creates profile + sends admin notification
- New booking → auto-generates appointment number + sends admin notification
- Any update → auto-updates `updated_at` timestamp

---

## Current Architecture (localStorage → Supabase)

The app currently uses **Zustand stores with localStorage persistence**. This means:
- Data is stored in the browser's localStorage
- Changes persist across page reloads
- Data does NOT sync across devices yet

### To Switch to Supabase (Future):
The store interfaces are designed to map directly to Supabase queries:

| Store Method | Supabase Equivalent |
|---|---|
| `addService(data)` | `supabase.from('services').insert(data)` |
| `updateService(id, patch)` | `supabase.from('services').update(patch).eq('id', id)` |
| `removeService(id)` | `supabase.from('services').delete().eq('id', id)` |
| `toggleVisible(id)` | `supabase.from('services').update({is_visible: !current}).eq('id', id)` |
| `visibleSorted()` | `supabase.from('services').select('*').eq('is_visible', true).order('display_order')` |

The Supabase client is already installed and configured at `src/lib/supabase.ts`.
To migrate, replace the Zustand `persist` middleware with Supabase queries in each store file.

---

## File Structure

```
nisho-salon/
├── .env.example              ← Copy to .env.local, fill with Supabase keys
├── supabase-schema.sql       ← Run this in Supabase SQL Editor
├── SUPABASE_SETUP.md         ← This file
├── src/
│   ├── lib/
│   │   ├── supabase.ts       ← Supabase client (already configured)
│   │   ├── auth-store.ts     ← Auth (customer + admin, separate)
│   │   ├── bookings-store.ts ← Bookings CRUD
│   │   ├── services-store.ts ← Services CRUD
│   │   ├── packages-store.ts ← Packages CRUD
│   │   ├── staff-store.ts    ← Staff CRUD
│   │   ├── gallery-store.ts  ← Gallery CRUD
│   │   ├── before-after-store.ts ← Before/After CRUD
│   │   ├── reviews-store.ts  ← Reviews CRUD
│   │   ├── settings-store.ts ← Salon settings
│   │   ├── logo-store.ts     ← Logo customization
│   │   ├── admin-notifications-store.ts ← Admin notification feed
│   │   ├── customer-notifications-store.ts ← Customer announcements
│   │   └── ui-store.ts       ← UI state (modals, menus)
│   ├── components/nisho/
│   │   ├── admin-dashboard.tsx     ← 14-tab admin panel
│   │   ├── admin-services.tsx      ← Service CRUD + gallery
│   │   ├── admin-packages.tsx      ← Package CRUD
│   │   ├── admin-staff.tsx         ← Staff CRUD
│   │   ├── admin-gallery.tsx       ← Gallery CRUD
│   │   ├── admin-before-after.tsx  ← Before/After CRUD
│   │   ├── admin-appointments.tsx  ← Booking management
│   │   ├── admin-customers.tsx     ← Customer management
│   │   ├── admin-analytics.tsx     ← Charts & analytics
│   │   ├── admin-reviews.tsx       ← Review moderation
│   │   ├── admin-settings.tsx      ← Salon settings
│   │   ├── admin-announcements.tsx ← Customer announcements
│   │   ├── admin-logo-customizer.tsx ← Logo customization
│   │   ├── admin-notifications-panel.tsx ← Admin notification feed
│   │   ├── admin-auth-modal.tsx    ← Separate admin login
│   │   ├── auth-modal.tsx          ← Customer login/signup
│   │   ├── booking-modal.tsx       ← 6-step booking flow
│   │   ├── service-detail-modal.tsx ← Service detail with gallery carousel
│   │   ├── customer-dashboard.tsx  ← Customer account (4 tabs)
│   │   ├── navbar.tsx             ← Navigation + auth + bells
│   │   ├── footer.tsx             ← Footer with settings
│   │   └── ... (30+ other components)
│   └── app/
│       ├── page.tsx               ← Main page (all sections)
│       ├── layout.tsx             ← Root layout with fonts
│       └── globals.css            ← Luxury design system
└── package.json
```

---

## Admin Credentials

There are **NO hardcoded admin credentials**. The first admin account must be created via:
1. Sign up as a customer on the website
2. Run the SQL: `UPDATE public.profiles SET is_admin = TRUE WHERE email = 'your-email@example.com';`
3. Log in via the Shield icon → Admin Login

Or create directly in SQL:
```sql
INSERT INTO public.profiles (id, name, phone, email, is_admin)
VALUES (gen_random_uuid(), 'Admin Name', '+92 300 0000000', 'admin@salon.com', TRUE);
```

---

## Testing Checklist

- [ ] Page loads without errors
- [ ] Customer signup works (name + phone + email + password)
- [ ] Customer login works (email or phone + password)
- [ ] Customer stays on website after login
- [ ] Customer can book a service (6-step flow)
- [ ] Booking appears in admin dashboard
- [ ] Admin login (Shield icon → separate modal)
- [ ] Admin dashboard shows all 14 tabs
- [ ] Admin can add/edit/delete services
- [ ] Admin can add gallery images to services
- [ ] Admin can change settings (name, phone, hours)
- [ ] Settings changes appear on website instantly
- [ ] Admin can create customer announcements
- [ ] Customer sees announcements in bell icon
- [ ] Admin sees booking notifications in bell icon
- [ ] Logo customization works (text, font, color)
