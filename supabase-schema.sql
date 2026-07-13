-- ============================================================================
-- NISHO'S SALON AI 2.0 — Complete Production Supabase Schema
-- ============================================================================
-- Run this ENTIRE file in Supabase SQL Editor once.
-- It is designed to be idempotent (safe to run multiple times).
-- ============================================================================

-- ============================================================================
-- 1. EXTENSIONS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 2. ENUMS (safe to re-run with EXCEPTION handling)
-- ============================================================================
DO $$ BEGIN CREATE TYPE service_category      AS ENUM ('Bridal','Hair','Facial','Makeup','Nails','Waxing','Spa');           EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE booking_status        AS ENUM ('Pending','Confirmed','Completed','Cancelled');                      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE review_status         AS ENUM ('Pending','Approved','Rejected');                                   EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE staff_availability    AS ENUM ('Available','Busy','Off');                                          EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE gallery_category      AS ENUM ('Mehndi','Mayun','Nikkah','Baraat','Walima','Engagement');          EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE admin_notif_type      AS ENUM ('booking','cancellation','status_change','review','signup','contact','system'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE customer_notif_type   AS ENUM ('announcement','new_package','new_service','new_deal','new_transformation','general'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 3. PROFILES TABLE (extends auth.users — managed by Supabase Auth)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  phone       TEXT,
  email       TEXT,
  avatar_url  TEXT,
  is_admin    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-create profile when a user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, phone, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'phone',
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 4. SERVICES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.services (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name             TEXT NOT NULL,
  category         service_category NOT NULL DEFAULT 'Facial',
  duration         TEXT NOT NULL,
  price            INTEGER NOT NULL CHECK (price >= 0),
  original_price   INTEGER CHECK (original_price IS NULL OR original_price >= 0),
  description      TEXT NOT NULL DEFAULT '',
  long_description TEXT DEFAULT '',
  icon             TEXT NOT NULL DEFAULT '✨',
  image_url        TEXT NOT NULL,
  gallery          JSONB NOT NULL DEFAULT '[]'::jsonb,
  included         JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_trending      BOOLEAN NOT NULL DEFAULT FALSE,
  is_premium       BOOLEAN NOT NULL DEFAULT FALSE,
  is_visible       BOOLEAN NOT NULL DEFAULT TRUE,
  display_order    INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_services_category ON public.services(category);
CREATE INDEX IF NOT EXISTS idx_services_visible  ON public.services(is_visible);
CREATE INDEX IF NOT EXISTS idx_services_order    ON public.services(display_order);

-- ============================================================================
-- 5. PACKAGES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.packages (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name             TEXT NOT NULL,
  tagline          TEXT NOT NULL DEFAULT '',
  price            INTEGER NOT NULL CHECK (price >= 0),
  original_price   INTEGER CHECK (original_price IS NULL OR original_price >= 0),
  duration         TEXT NOT NULL,
  features         JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_popular       BOOLEAN NOT NULL DEFAULT FALSE,
  badge            TEXT,
  image_url        TEXT NOT NULL,
  is_visible       BOOLEAN NOT NULL DEFAULT TRUE,
  display_order    INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_packages_visible ON public.packages(is_visible);
CREATE INDEX IF NOT EXISTS idx_packages_order   ON public.packages(display_order);

-- ============================================================================
-- 6. STAFF TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.staff (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name             TEXT NOT NULL,
  role             TEXT NOT NULL,
  specialization   JSONB NOT NULL DEFAULT '[]'::jsonb,
  experience       INTEGER NOT NULL DEFAULT 0,
  rating           NUMERIC(2,1) NOT NULL DEFAULT 5.0,
  reviews_count    INTEGER NOT NULL DEFAULT 0,
  image_url        TEXT NOT NULL,
  working_hours    TEXT NOT NULL,
  availability     staff_availability NOT NULL DEFAULT 'Available',
  is_visible       BOOLEAN NOT NULL DEFAULT TRUE,
  display_order    INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_staff_visible ON public.staff(is_visible);
CREATE INDEX IF NOT EXISTS idx_staff_order   ON public.staff(display_order);

-- ============================================================================
-- 7. GALLERY TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.gallery (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title            TEXT NOT NULL,
  image_url        TEXT NOT NULL,
  category         gallery_category NOT NULL DEFAULT 'Baraat',
  is_visible       BOOLEAN NOT NULL DEFAULT TRUE,
  display_order    INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_gallery_visible ON public.gallery(is_visible);
CREATE INDEX IF NOT EXISTS idx_gallery_order   ON public.gallery(display_order);

-- ============================================================================
-- 8. BEFORE_AFTER TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.before_after (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title            TEXT NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  category         TEXT NOT NULL DEFAULT 'Bridal',
  before_image     TEXT NOT NULL,
  after_image      TEXT NOT NULL,
  is_visible       BOOLEAN NOT NULL DEFAULT TRUE,
  display_order    INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_before_after_visible ON public.before_after(is_visible);
CREATE INDEX IF NOT EXISTS idx_before_after_order   ON public.before_after(display_order);

-- ============================================================================
-- 9. BOOKINGS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.bookings (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_number  TEXT NOT NULL UNIQUE,
  user_id             UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  service_id          TEXT,
  service_name        TEXT NOT NULL,
  service_price       INTEGER NOT NULL DEFAULT 0,
  staff_id            TEXT,
  staff_name          TEXT,
  booking_date        DATE NOT NULL,
  booking_time        TEXT NOT NULL,
  customer_name       TEXT NOT NULL,
  customer_phone      TEXT NOT NULL,
  customer_email      TEXT,
  notes               TEXT,
  status              booking_status NOT NULL DEFAULT 'Pending',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_bookings_user    ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_date    ON public.bookings(booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status  ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_phone   ON public.bookings(customer_phone);
CREATE INDEX IF NOT EXISTS idx_bookings_created ON public.bookings(created_at DESC);

-- Auto-generate appointment number
CREATE SEQUENCE IF NOT EXISTS appointment_seq START 1;
CREATE OR REPLACE FUNCTION public.generate_appointment_number() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.appointment_number IS NULL OR NEW.appointment_number = '' THEN
    NEW.appointment_number := 'NS-' || lpad((nextval('appointment_seq')::text), 6, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS set_appointment_number ON public.bookings;
CREATE TRIGGER set_appointment_number
  BEFORE INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.generate_appointment_number();

-- ============================================================================
-- 10. REVIEWS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reviews (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_name        TEXT NOT NULL,
  booking_id       UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  service_id       TEXT NOT NULL,
  service_name     TEXT NOT NULL,
  rating           INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text      TEXT NOT NULL,
  status           review_status NOT NULL DEFAULT 'Pending',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_reviews_user    ON public.reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_status  ON public.reviews(status);
CREATE INDEX IF NOT EXISTS idx_reviews_created ON public.reviews(created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_reviews_booking_unique ON public.reviews(booking_id) WHERE booking_id IS NOT NULL;

-- ============================================================================
-- 11. SETTINGS TABLE (singleton — single row enforced by CHECK id = 1)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.settings (
  id              SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  salon_name      TEXT NOT NULL DEFAULT 'Nisho''s Salon',
  tagline         TEXT NOT NULL DEFAULT 'Where AI Meets Artistry',
  address         TEXT NOT NULL DEFAULT '',
  phone           TEXT NOT NULL DEFAULT '',
  whatsapp        TEXT NOT NULL DEFAULT '',
  email           TEXT NOT NULL DEFAULT '',
  working_hours   JSONB NOT NULL DEFAULT '[]'::jsonb,
  social_links    JSONB NOT NULL DEFAULT '{}'::jsonb,
  map_url         TEXT DEFAULT '',
  logo_text       TEXT NOT NULL DEFAULT 'NISHO''S',
  logo_subtitle   TEXT NOT NULL DEFAULT 'S A L O N  ·  A I',
  logo_font       TEXT NOT NULL DEFAULT 'var(--font-playfair), Georgia, serif',
  logo_color      TEXT NOT NULL DEFAULT '#c9a961',
  logo_size       TEXT NOT NULL DEFAULT '1.875rem',
  logo_spacing    TEXT NOT NULL DEFAULT '0.02em',
  logo_italic     BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO public.settings (id) VALUES (1) ON CONFLICT DO NOTHING;

-- ============================================================================
-- 12. ADMIN NOTIFICATIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_notifications (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type            admin_notif_type NOT NULL DEFAULT 'system',
  title           TEXT NOT NULL,
  message         TEXT NOT NULL,
  icon            TEXT,
  metadata        JSONB DEFAULT '{}'::jsonb,
  is_read         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_admin_notif_read    ON public.admin_notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_admin_notif_created ON public.admin_notifications(created_at DESC);

-- ============================================================================
-- 13. CUSTOMER NOTIFICATIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.customer_notifications (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type            customer_notif_type NOT NULL DEFAULT 'general',
  title           TEXT NOT NULL,
  message         TEXT NOT NULL,
  icon            TEXT,
  link_url        TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_customer_notif_created ON public.customer_notifications(created_at DESC);

-- Per-user read tracking for customer notifications
CREATE TABLE IF NOT EXISTS public.notification_reads (
  notification_id UUID REFERENCES public.customer_notifications(id) ON DELETE CASCADE,
  user_id         UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  read_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (notification_id, user_id)
);

-- ============================================================================
-- 14. AUTO-UPDATE updated_at TRIGGER (applies to all tables)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.update_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE t TEXT;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'profiles','services','packages','staff','gallery',
    'before_after','bookings','reviews','settings','admin_notifications'
  ]) LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS set_updated_at ON public.%I;', t);
    EXECUTE format('CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();', t);
  END LOOP;
END $$;

-- ============================================================================
-- 15. AUTO-NOTIFICATION ON BOOKING (triggers admin notification)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.notify_new_booking() RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.admin_notifications (type, title, message, icon, metadata)
  VALUES (
    'booking',
    'New booking received',
    NEW.customer_name || ' booked ' || NEW.service_name || ' for ' || to_char(NEW.booking_date, 'Mon DD') || ' at ' || NEW.booking_time,
    '📅',
    jsonb_build_object('appointment_number', NEW.appointment_number, 'booking_id', NEW.id)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS on_booking_created ON public.bookings;
CREATE TRIGGER on_booking_created
  AFTER INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.notify_new_booking();

-- ============================================================================
-- 16. AUTO-NOTIFICATION ON SIGNUP
-- ============================================================================
CREATE OR REPLACE FUNCTION public.notify_new_signup() RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.admin_notifications (type, title, message, icon, metadata)
  VALUES (
    'signup',
    'New customer registered',
    NEW.name || ' just created an account (' || COALESCE(NEW.email, 'no email') || ')',
    '👋',
    jsonb_build_object('user_id', NEW.id)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS on_profile_created ON public.profiles;
CREATE TRIGGER on_profile_created
  AFTER INSERT ON public.profiles
  FOR EACH ROW WHEN (NOT NEW.is_admin)
  EXECUTE FUNCTION public.notify_new_signup();

-- ============================================================================
-- 17. ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.before_after           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_notifications    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_reads     ENABLE ROW LEVEL SECURITY;

-- Helper function: is current user an admin?
CREATE OR REPLACE FUNCTION public.is_admin() RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ---- PROFILES ----
DROP POLICY IF EXISTS "Users view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- ---- SERVICES ----
DROP POLICY IF EXISTS "Public reads visible services" ON public.services;
DROP POLICY IF EXISTS "Admins manage services" ON public.services;
CREATE POLICY "Public reads visible services" ON public.services
  FOR SELECT USING (is_visible = TRUE OR public.is_admin());
CREATE POLICY "Admins manage services" ON public.services
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- PACKAGES ----
DROP POLICY IF EXISTS "Public reads visible packages" ON public.packages;
DROP POLICY IF EXISTS "Admins manage packages" ON public.packages;
CREATE POLICY "Public reads visible packages" ON public.packages
  FOR SELECT USING (is_visible = TRUE OR public.is_admin());
CREATE POLICY "Admins manage packages" ON public.packages
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- STAFF ----
DROP POLICY IF EXISTS "Public reads visible staff" ON public.staff;
DROP POLICY IF EXISTS "Admins manage staff" ON public.staff;
CREATE POLICY "Public reads visible staff" ON public.staff
  FOR SELECT USING (is_visible = TRUE OR public.is_admin());
CREATE POLICY "Admins manage staff" ON public.staff
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- GALLERY ----
DROP POLICY IF EXISTS "Public reads visible gallery" ON public.gallery;
DROP POLICY IF EXISTS "Admins manage gallery" ON public.gallery;
CREATE POLICY "Public reads visible gallery" ON public.gallery
  FOR SELECT USING (is_visible = TRUE OR public.is_admin());
CREATE POLICY "Admins manage gallery" ON public.gallery
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- BEFORE_AFTER ----
DROP POLICY IF EXISTS "Public reads visible before_after" ON public.before_after;
DROP POLICY IF EXISTS "Admins manage before_after" ON public.before_after;
CREATE POLICY "Public reads visible before_after" ON public.before_after
  FOR SELECT USING (is_visible = TRUE OR public.is_admin());
CREATE POLICY "Admins manage before_after" ON public.before_after
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- SETTINGS ----
DROP POLICY IF EXISTS "Public reads settings" ON public.settings;
DROP POLICY IF EXISTS "Admins update settings" ON public.settings;
CREATE POLICY "Public reads settings" ON public.settings
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins update settings" ON public.settings
  FOR UPDATE USING (public.is_admin());

-- ---- BOOKINGS ----
DROP POLICY IF EXISTS "Users view own bookings" ON public.bookings;
DROP POLICY IF EXISTS "Anyone creates bookings" ON public.bookings;
DROP POLICY IF EXISTS "Users update own bookings" ON public.bookings;
DROP POLICY IF EXISTS "Admins delete bookings" ON public.bookings;
CREATE POLICY "Users view own bookings" ON public.bookings
  FOR SELECT USING (
    auth.uid() = user_id
    OR public.is_admin()
    OR customer_phone = (SELECT phone FROM public.profiles WHERE id = auth.uid())
  );
CREATE POLICY "Anyone creates bookings" ON public.bookings
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Users update own bookings" ON public.bookings
  FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admins delete bookings" ON public.bookings
  FOR DELETE USING (public.is_admin());

-- ---- REVIEWS ----
DROP POLICY IF EXISTS "Public reads approved reviews" ON public.reviews;
DROP POLICY IF EXISTS "Users create reviews" ON public.reviews;
DROP POLICY IF EXISTS "Users update own reviews" ON public.reviews;
DROP POLICY IF EXISTS "Admins delete reviews" ON public.reviews;
CREATE POLICY "Public reads approved reviews" ON public.reviews
  FOR SELECT USING (status = 'Approved' OR user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Users create reviews" ON public.reviews
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users update own reviews" ON public.reviews
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Admins delete reviews" ON public.reviews
  FOR DELETE USING (public.is_admin());

-- ---- ADMIN NOTIFICATIONS (admin only) ----
DROP POLICY IF EXISTS "Admins manage admin_notifications" ON public.admin_notifications;
CREATE POLICY "Admins manage admin_notifications" ON public.admin_notifications
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- CUSTOMER NOTIFICATIONS (public read, admin write) ----
DROP POLICY IF EXISTS "Public reads customer_notifications" ON public.customer_notifications;
DROP POLICY IF EXISTS "Admins manage customer_notifications" ON public.customer_notifications;
CREATE POLICY "Public reads customer_notifications" ON public.customer_notifications
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage customer_notifications" ON public.customer_notifications
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- NOTIFICATION READS ----
DROP POLICY IF EXISTS "Users manage own reads" ON public.notification_reads;
CREATE POLICY "Users manage own reads" ON public.notification_reads
  FOR ALL USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- 18. SEED DATA — SERVICES (12 services)
-- ============================================================================
INSERT INTO public.services (name, category, duration, price, original_price, description, long_description, icon, image_url, gallery, included, is_trending, is_premium, display_order) VALUES
('Royal Bridal Makeup', 'Bridal', '4 hrs', 85000, 110000, 'Full bridal package with HD makeup, hair styling, draping & touch-ups.', 'Our signature Royal Bridal experience — a complete transformation curated by Nisho Khan herself.', '👰', 'https://images.unsplash.com/photo-1607602132700-068258431c6c?w=900&h=600&fit=crop', '["https://images.unsplash.com/photo-1607602132700-068258431c6c?w=900&h=600&fit=crop"]'::jsonb, '["HD long-wear makeup (14+ hours)","Bridal hair styling with extensions","Saree/lehenga draping","Pre-wedding trial session","Touch-up kit to take home","False lashes & airbrush contouring"]'::jsonb, TRUE, TRUE, 0),
('Keratin Hair Treatment', 'Hair', '3 hrs', 25000, 32000, 'Brazilian keratin therapy for silky, frizz-free hair that lasts months.', 'Transform frizzy, unmanageable hair into silky, mirror-smooth locks.', '💇‍♀️', 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=900&h=600&fit=crop', '["https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=900&h=600&fit=crop"]'::jsonb, '["Formaldehyde-free keratin formula","Argan oil deep conditioning","Professional wash & blow-dry","Flat-iron sealing","Aftercare sulfate-free shampoo","Styling tips from master artist"]'::jsonb, TRUE, TRUE, 1),
('Hydra Glow Facial', 'Facial', '90 min', 8500, 11000, 'Deep hydration facial with hyaluronic acid & 24K gold serum.', 'Walk in dull, walk out glowing.', '✨', 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=900&h=600&fit=crop', '["https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=900&h=600&fit=crop"]'::jsonb, '["Deep cleanse & enzyme exfoliation","Hyaluronic acid hydration mask","24K gold serum infusion","Lymphatic drainage massage","LED light therapy (red)","Sunscreen + moisturizer finish"]'::jsonb, TRUE, FALSE, 2),
('Luxury Manicure & Pedicure', 'Nails', '75 min', 5500, NULL, 'Spa-grade nail care with paraffin wax, exfoliation & gel polish.', 'A spa-grade nail ritual that pampers hands and feet.', '💅', 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=900&h=600&fit=crop', '["https://images.unsplash.com/photo-1604654894610-df63bc536371?w=900&h=600&fit=crop"]'::jsonb, '["Aromatherapy soak","Full exfoliation & paraffin wax","Cuticle care & nail shaping","Shea butter hand/foot massage","Gel polish (80+ shades)","Quick-dry finish"]'::jsonb, FALSE, FALSE, 3),
('Hair Spa & Scalp Therapy', 'Spa', '60 min', 6500, NULL, 'Ayurvedic scalp massage with hot oil & deep conditioning mask.', 'An ancient Ayurvedic ritual reborn for modern stress.', '🧖‍♀️', 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=900&h=600&fit=crop', '["https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=900&h=600&fit=crop"]'::jsonb, '["Warm herb-infused oil application","Marma-point scalp massage (25 min)","Deep-conditioning hair mask","Steam therapy","Neck & shoulder massage","Wash & blow-dry finish"]'::jsonb, FALSE, FALSE, 4),
('Full Body Waxing', 'Waxing', '90 min', 7500, NULL, 'Roll-on rich wax with after-care lotion & soothing gel.', 'Silky smooth skin from head to toe.', '🌸', 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=900&h=600&fit=crop', '["https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=900&h=600&fit=crop"]'::jsonb, '["Arms, legs, underarms & full body","Roll-on rich wax (hypoallergenic)","Pre-wax cleanse & post-wax soothing","Aloe vera calming gel","After-care lotion (prevent ingrowns)","Single-use hygienic applicators"]'::jsonb, FALSE, FALSE, 5),
('Party Glam Makeup', 'Makeup', '90 min', 15000, 18000, 'Smudge-proof HD party makeup with lashes & contouring.', 'Camera-ready glam for any event.', '💋', 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=900&h=600&fit=crop', '["https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=900&h=600&fit=crop"]'::jsonb, '["HD smudge-proof foundation","Sculpted contour & highlight","Smokey or cut-crease eye makeup","Premium false lashes","Long-wear lip color","Setting spray for 10+ hr wear"]'::jsonb, TRUE, FALSE, 6),
('Balayage & Highlights', 'Hair', '4 hrs', 22000, 28000, 'Hand-painted highlights for a sun-kissed dimensional look.', 'The art of balayage — free-hand painting.', '🎨', 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900&h=600&fit=crop', '["https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900&h=600&fit=crop"]'::jsonb, '["Free-hand balayage painting","Olaplex bond protection","Custom toner for perfect shade","Gloss finish for shine","Wash, tone & blow-dry","Color-care aftercare kit"]'::jsonb, FALSE, TRUE, 7),
('Diamond Glow Facial', 'Facial', '120 min', 18000, NULL, 'Diamond-tip microdermabrasion with vitamin C infusion.', 'Our most advanced facial.', '💎', 'https://images.unsplash.com/photo-1614116894378-53c1f4dc8c0a?w=900&h=600&fit=crop', '["https://images.unsplash.com/photo-1614116894378-53c1f4dc8c0a?w=900&h=600&fit=crop"]'::jsonb, '["Diamond-tip microdermabrasion","Vitamin C brightening infusion","Hyaluronic acid hydration","Lymphatic drainage + lifting massage","LED light therapy (red + blue)","Eye & lip treatment"]'::jsonb, FALSE, TRUE, 8),
('Nail Art Extension', 'Nails', '120 min', 9500, NULL, 'Gel extensions with custom 3D art, crystals & chrome finish.', 'Express your style with bespoke nail extensions.', '💎', 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=900&h=600&fit=crop', '["https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=900&h=600&fit=crop"]'::jsonb, '["Gel-X, acrylic, or polygel extensions","Custom shape & length","Hand-painted 3D art","Swarovski crystal embellishments","Chrome or mirror finish option","Cuticle care + top coat"]'::jsonb, TRUE, FALSE, 9),
('Mehndi Application', 'Bridal', '3 hrs', 12000, NULL, 'Intricate bridal mehndi by master artists with organic cone.', 'Bridal mehndi is an heirloom.', '🌿', 'https://images.unsplash.com/photo-1610030469983-981550a3f8a5?w=900&h=600&fit=crop', '["https://images.unsplash.com/photo-1610030469983-981550a3f8a5?w=900&h=600&fit=crop"]'::jsonb, '["Both hands (front + back)","Both feet (front)","Custom bride & groom initials motif","100% organic Rajasthani henna","Eucalyptus oil for darker stain","After-care balm"]'::jsonb, FALSE, FALSE, 10),
('Pre-Bridal Glow Package', 'Bridal', '6 hrs', 45000, 60000, 'Multi-session skincare, polish, massage & hair prep for brides.', 'A complete bridal glow journey.', '💝', 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=900&h=600&fit=crop', '["https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=900&h=600&fit=crop"]'::jsonb, '["3 premium facials (4 weeks program)","Full body polish & glow mask","Hair spa & scalp therapy","Manicure + pedicure","Full body waxing + threading","Personalized bridal glow calendar"]'::jsonb, FALSE, TRUE, 11)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 19. SEED DATA — PACKAGES (6 packages)
-- ============================================================================
INSERT INTO public.packages (name, tagline, price, original_price, duration, features, is_popular, badge, image_url, display_order) VALUES
('Royal Bridal Package', 'Complete wedding day transformation', 195000, 250000, '8 hrs · 3 sessions', '["Bridal HD Makeup & Hair","Mehndi (Both Hands & Feet)","Pre-Bridal Glow Facial","Manicure, Pedicure & Waxing","Two Touch-up Sessions","Trial Session Included","Free Draping & Accessories"]'::jsonb, TRUE, 'Most Loved', 'https://images.unsplash.com/photo-1607602132700-068258431c6c?w=900&h=600&fit=crop', 0),
('Glow Package', 'Radiance for any occasion', 32000, 42000, '4 hrs', '["Hydra Glow Facial","Party Makeup","Hair Styling","Manicure","Eyebrow Threading"]'::jsonb, FALSE, 'Trending', 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=900&h=600&fit=crop', 1),
('Student Glow Up', 'Affordable glam for students', 12500, NULL, '2 hrs', '["Express Facial","Soft Party Makeup","Hair Styling","Manicure"]'::jsonb, FALSE, 'Best Value', 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=900&h=600&fit=crop', 2),
('Luxury Skin Package', 'Premium skin rejuvenation', 55000, 70000, '5 hrs', '["Diamond Glow Facial","Chemical Peel","LED Light Therapy","Eye Treatment","Neck & Decolletage Care","Home Care Kit"]'::jsonb, FALSE, 'Premium', 'https://images.unsplash.com/photo-1614116894378-53c1f4dc8c0a?w=900&h=600&fit=crop', 3),
('Hair Transformation', 'Complete hair makeover', 48000, 60000, '6 hrs', '["Hair Cut & Style","Keratin Treatment","Balayage / Highlights","Hair Spa","Scalp Therapy","Premium Products"]'::jsonb, FALSE, NULL, 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900&h=600&fit=crop', 4),
('Monthly Membership', 'Year-round beauty care', 35000, NULL, 'Per month', '["4 Facials / Month","2 Hair Styling Sessions","Unlimited Manicure","Priority Booking","15% Off All Services","Birthday Gift"]'::jsonb, FALSE, 'Best for Regulars', 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=900&h=600&fit=crop', 5)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 20. SEED DATA — STAFF (6 members)
-- ============================================================================
INSERT INTO public.staff (name, role, specialization, experience, rating, reviews_count, image_url, working_hours, availability, display_order) VALUES
('Nisho Khan', 'Founder & Master Bridal Artist', '["Bridal Makeup","HD Glam","Hair Styling"]'::jsonb, 12, 4.9, 432, 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600&h=600&fit=crop', '10:00 AM - 8:00 PM', 'Available', 0),
('Ayesha Malik', 'Senior Hair Stylist', '["Balayage","Keratin","Hair Color"]'::jsonb, 8, 4.8, 287, 'https://images.unsplash.com/photo-1559548331-f9cb98001426?w=600&h=600&fit=crop', '11:00 AM - 9:00 PM', 'Available', 1),
('Sana Tariq', 'Facial & Skincare Expert', '["Hydra Facial","Diamond Glow","Skin Therapy"]'::jsonb, 6, 4.9, 198, 'https://images.unsplash.com/photo-1614116894378-53c1f4dc8c0a?w=600&h=600&fit=crop', '10:00 AM - 7:00 PM', 'Busy', 2),
('Mariam Javed', 'Nail Art Specialist', '["Gel Extensions","3D Nail Art","Chrome Nails"]'::jsonb, 5, 4.7, 156, 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=600&fit=crop', '12:00 PM - 8:00 PM', 'Available', 3),
('Zara Sheikh', 'Mehndi & Bridal Artist', '["Bridal Mehndi","Arabic Henna","Indian Henna"]'::jsonb, 9, 4.9, 312, 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&h=600&fit=crop', '10:00 AM - 9:00 PM', 'Off', 4),
('Hira Aslam', 'Makeup & Party Glam Artist', '["Party Makeup","Engagement Glam","Soft Glam"]'::jsonb, 7, 4.8, 224, 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=600&h=600&fit=crop', '11:00 AM - 9:00 PM', 'Available', 5)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 21. SEED DATA — GALLERY (9 items)
-- ============================================================================
INSERT INTO public.gallery (title, image_url, category, display_order) VALUES
('Royal Red Bridal', 'https://images.unsplash.com/photo-1607602132700-068258431c6c?w=800&h=1000&fit=crop', 'Baraat', 0),
('Mehndi Sunshine Glow', 'https://images.unsplash.com/photo-1610030469983-981550a3f8a5?w=800&h=1000&fit=crop', 'Mehndi', 1),
('Pastel Nikkah Look', 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=800&h=1000&fit=crop', 'Nikkah', 2),
('Walima Crystal Glam', 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&h=1000&fit=crop', 'Walima', 3),
('Mayun Yellow Magic', 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&h=1000&fit=crop', 'Mayun', 4),
('Engagement Soft Glow', 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800&h=1000&fit=crop', 'Engagement', 5),
('Maroon Baraat Bride', 'https://images.unsplash.com/photo-1595956553066-fe24a8c33395?w=800&h=1000&fit=crop', 'Baraat', 6),
('Floral Mehndi Day', 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&h=1000&fit=crop', 'Mehndi', 7),
('Ivory Nikkah Elegance', 'https://images.unsplash.com/photo-1561489413-985b06da5bee?w=800&h=1000&fit=crop', 'Nikkah', 8)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 22. SEED DATA — BEFORE_AFTER (3 items)
-- ============================================================================
INSERT INTO public.before_after (title, description, category, before_image, after_image, display_order) VALUES
('Bridal Transformation', 'Complete bridal look with HD makeup, contouring, and statement eyes — lasts 14+ hours', 'Bridal', 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=900&h=600&fit=crop', 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=900&h=600&fit=crop', 0),
('Balayage Hair Color', 'Hand-painted caramel balayage with Olaplex bond treatment for healthy, dimensional color', 'Hair', 'https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=900&h=600&fit=crop', 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=900&h=600&fit=crop', 1),
('Diamond Glow Facial', 'Microdermabrasion + vitamin C infusion — visible radiance and smoother texture after one session', 'Facial', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=900&h=600&fit=crop', 'https://images.unsplash.com/photo-1614116894378-53c1f4dc8c0a?w=900&h=600&fit=crop', 2)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 23. SEED DATA — SETTINGS
-- ============================================================================
UPDATE public.settings SET
  salon_name = 'Nisho''s Salon',
  tagline = 'Where AI Meets Artistry',
  address = 'M-Block, Gulberg III, Lahore, Pakistan',
  phone = '+92 300 1234567',
  whatsapp = '+92 300 1234567',
  email = 'hello@nishossalon.pk',
  working_hours = '[{"day":"Monday - Friday","time":"10:00 AM - 9:00 PM"},{"day":"Saturday","time":"10:00 AM - 10:00 PM"},{"day":"Sunday","time":"12:00 PM - 8:00 PM"}]'::jsonb,
  social_links = '{"instagram":"@nishossalon","tiktok":"@nishossalon","facebook":"NishosSalon","youtube":""}'::jsonb,
  map_url = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3401.234567!2d74.3436!3d31.5204!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391903e678c5eefb%3A0x0!2sGulberg%20III%2C%20Lahore!5e0!3m2!1sen!2s!4v1700000000000'
WHERE id = 1;

-- ============================================================================
-- 24. SEED DATA — CUSTOMER NOTIFICATIONS (2 announcements)
-- ============================================================================
INSERT INTO public.customer_notifications (type, title, message, icon, link_url) VALUES
('announcement', '🎉 Grand Sale — 25% Off All Bridal Packages!', 'Book your bridal package this month and get 25% off. Limited slots available.', '🎉', '#packages'),
('new_deal', '✨ New Deal: Student Glow Up — Rs 12,500', 'Affordable glam package for students. Express facial + soft makeup + hair styling + manicure.', '✨', '#packages')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 25. SEED DATA — ADMIN NOTIFICATIONS (3 sample)
-- ============================================================================
INSERT INTO public.admin_notifications (type, title, message, icon, is_read, created_at) VALUES
('booking', 'New booking received', 'Aiman Ali booked Royal Bridal Makeup for tomorrow at 10:00 AM', '📅', FALSE, now() - interval '2 hours'),
('review', 'New 5-star review', 'Sara Khan left a 5-star review on Keratin Hair Treatment', '⭐', FALSE, now() - interval '5 hours'),
('signup', 'New customer registered', 'Hira Tariq just created an account', '👋', TRUE, now() - interval '1 day')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 26. MAKE YOURSELF ADMIN
-- ============================================================================
-- After signing up via the website (which creates a profile row),
-- run this SQL to grant yourself admin access:
--
-- UPDATE public.profiles SET is_admin = TRUE WHERE email = 'your-email@example.com';
--
-- Or to create an admin account directly (for development only):
--
-- INSERT INTO public.profiles (id, name, phone, email, is_admin)
-- VALUES (
--   '00000000-0000-0000-0000-000000000000',
--   'Admin',
--   '+92 300 0000000',
--   'admin@salon.com',
--   TRUE
-- );
-- ============================================================================

-- ============================================================================
-- END OF SCHEMA — All tables, RLS, triggers, and seed data are ready.
-- ============================================================================