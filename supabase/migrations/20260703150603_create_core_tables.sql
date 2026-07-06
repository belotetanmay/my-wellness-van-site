/*
# Create Core Schema — Nivara Wellness Platform (fix)

Fixes RLS policy references: in USING/WITH CHECK clauses,
the row is referenced by the table name itself (e.g. vans.vendor_id),
not an alias like van.vendor_id.
*/

-- ============ PROFILES ============
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text DEFAULT '',
  role text NOT NULL DEFAULT 'consumer' CHECK (role IN ('consumer','vendor','admin')),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id OR EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ============ VENDORS ============
CREATE TABLE IF NOT EXISTS vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  rto_certified boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "vendors_select" ON vendors;
CREATE POLICY "vendors_select" ON vendors FOR SELECT
  TO anon, authenticated USING (
    status = 'approved' OR auth.uid() = user_id OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );
DROP POLICY IF EXISTS "vendors_insert_own" ON vendors;
CREATE POLICY "vendors_insert_own" ON vendors FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "vendors_update_own" ON vendors;
CREATE POLICY "vendors_update_own" ON vendors FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "vendors_admin_update" ON vendors;
CREATE POLICY "vendors_admin_update" ON vendors FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

-- ============ VANS ============
CREATE TABLE IF NOT EXISTS vans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  name text NOT NULL,
  city text NOT NULL,
  area text NOT NULL,
  tags text[] DEFAULT '{}',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  lat double precision,
  lng double precision,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE vans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "vans_select_public" ON vans;
CREATE POLICY "vans_select_public" ON vans FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "vans_insert_own" ON vans;
CREATE POLICY "vans_insert_own" ON vans FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM vendors v WHERE v.id = vans.vendor_id AND v.user_id = auth.uid()
  ));
DROP POLICY IF EXISTS "vans_update_own" ON vans;
CREATE POLICY "vans_update_own" ON vans FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM vendors v WHERE v.id = vans.vendor_id AND v.user_id = auth.uid()
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM vendors v WHERE v.id = vans.vendor_id AND v.user_id = auth.uid()
  ));
DROP POLICY IF EXISTS "vans_delete_own" ON vans;
CREATE POLICY "vans_delete_own" ON vans FOR DELETE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM vendors v WHERE v.id = vans.vendor_id AND v.user_id = auth.uid()
  ));

-- ============ SLOTS ============
CREATE TABLE IF NOT EXISTS slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  van_id uuid NOT NULL REFERENCES vans(id) ON DELETE CASCADE,
  datetime timestamptz NOT NULL,
  tier text NOT NULL CHECK (tier IN ('15min','30min','45min')),
  time_of_day text NOT NULL CHECK (time_of_day IN ('morning','afternoon','evening','night')),
  total_count integer NOT NULL DEFAULT 1,
  available_count integer NOT NULL DEFAULT 1,
  CONSTRAINT available_not_negative CHECK (available_count >= 0)
);
ALTER TABLE slots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "slots_select_public" ON slots;
CREATE POLICY "slots_select_public" ON slots FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "slots_insert_own" ON slots;
CREATE POLICY "slots_insert_own" ON slots FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM vans v JOIN vendors vd ON v.vendor_id = vd.id
    WHERE v.id = slots.van_id AND vd.user_id = auth.uid()
  ));
DROP POLICY IF EXISTS "slots_update_own" ON slots;
CREATE POLICY "slots_update_own" ON slots FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM vans v JOIN vendors vd ON v.vendor_id = vd.id
    WHERE v.id = slots.van_id AND vd.user_id = auth.uid()
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM vans v JOIN vendors vd ON v.vendor_id = vd.id
    WHERE v.id = slots.van_id AND vd.user_id = auth.uid()
  ));
DROP POLICY IF EXISTS "slots_delete_own" ON slots;
CREATE POLICY "slots_delete_own" ON slots FOR DELETE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM vans v JOIN vendors vd ON v.vendor_id = vd.id
    WHERE v.id = slots.van_id AND vd.user_id = auth.uid()
  ));

-- ============ BOOKINGS ============
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  van_id uuid NOT NULL REFERENCES vans(id) ON DELETE CASCADE,
  slot_id uuid NOT NULL REFERENCES slots(id) ON DELETE CASCADE,
  tier text NOT NULL CHECK (tier IN ('15min','30min','45min')),
  price_paid integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','completed','cancelled')),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "bookings_select_own" ON bookings;
CREATE POLICY "bookings_select_own" ON bookings FOR SELECT
  TO authenticated USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM vans v JOIN vendors vd ON v.vendor_id = vd.id
    WHERE v.id = bookings.van_id AND vd.user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));
DROP POLICY IF EXISTS "bookings_insert_own" ON bookings;
CREATE POLICY "bookings_insert_own" ON bookings FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "bookings_update_own" ON bookings;
CREATE POLICY "bookings_update_own" ON bookings FOR UPDATE
  TO authenticated USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  )) WITH CHECK (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));
DROP POLICY IF EXISTS "bookings_delete_own" ON bookings;
CREATE POLICY "bookings_delete_own" ON bookings FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============ SESSION_PREFERENCES ============
CREATE TABLE IF NOT EXISTS session_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  aromatherapy text DEFAULT '',
  lighting text DEFAULT '',
  audio text DEFAULT ''
);
ALTER TABLE session_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "prefs_select_own" ON session_preferences;
CREATE POLICY "prefs_select_own" ON session_preferences FOR SELECT
  TO authenticated USING (EXISTS (
    SELECT 1 FROM bookings b WHERE b.id = session_preferences.booking_id AND b.user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));
DROP POLICY IF EXISTS "prefs_insert_own" ON session_preferences;
CREATE POLICY "prefs_insert_own" ON session_preferences FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM bookings b WHERE b.id = session_preferences.booking_id AND b.user_id = auth.uid()
  ));
DROP POLICY IF EXISTS "prefs_update_own" ON session_preferences;
CREATE POLICY "prefs_update_own" ON session_preferences FOR UPDATE
  TO authenticated USING (EXISTS (
    SELECT 1 FROM bookings b WHERE b.id = session_preferences.booking_id AND b.user_id = auth.uid()
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM bookings b WHERE b.id = session_preferences.booking_id AND b.user_id = auth.uid()
  ));

-- ============ REVIEWS ============
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text DEFAULT '',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "reviews_select_public" ON reviews;
CREATE POLICY "reviews_select_public" ON reviews FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "reviews_insert_own" ON reviews;
CREATE POLICY "reviews_insert_own" ON reviews FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM bookings b WHERE b.id = reviews.booking_id AND b.user_id = auth.uid()
  ));

-- ============ PRICING_TIERS ============
CREATE TABLE IF NOT EXISTS pricing_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tier_name text NOT NULL,
  duration_minutes integer NOT NULL,
  time_of_day text NOT NULL CHECK (time_of_day IN ('morning','afternoon','evening','night')),
  base_price integer NOT NULL,
  cluster_price integer NOT NULL,
  features text[] DEFAULT '{}'
);
ALTER TABLE pricing_tiers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pricing_select_public" ON pricing_tiers;
CREATE POLICY "pricing_select_public" ON pricing_tiers FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "pricing_admin_write" ON pricing_tiers;
CREATE POLICY "pricing_admin_write" ON pricing_tiers FOR ALL
  TO authenticated USING (EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

-- ============ CONTACT_SUBMISSIONS ============
CREATE TABLE IF NOT EXISTS contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reason text NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "contact_insert_any" ON contact_submissions;
CREATE POLICY "contact_insert_any" ON contact_submissions FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "contact_admin_read" ON contact_submissions;
CREATE POLICY "contact_admin_read" ON contact_submissions FOR SELECT
  TO authenticated USING (EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

-- ============ NEWSLETTER_SUBSCRIBERS ============
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  subscribed_at timestamptz DEFAULT now()
);
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "newsletter_insert_any" ON newsletter_subscribers;
CREATE POLICY "newsletter_insert_any" ON newsletter_subscribers FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "newsletter_admin_read" ON newsletter_subscribers;
CREATE POLICY "newsletter_admin_read" ON newsletter_subscribers FOR SELECT
  TO authenticated USING (EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

-- ============ VAN_LOCATIONS ============
CREATE TABLE IF NOT EXISTS van_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  van_id uuid NOT NULL REFERENCES vans(id) ON DELETE CASCADE,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE van_locations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "vanloc_select_public" ON van_locations;
CREATE POLICY "vanloc_select_public" ON van_locations FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "vanloc_insert_own" ON van_locations;
CREATE POLICY "vanloc_insert_own" ON van_locations FOR INSERT
  TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM vans v JOIN vendors vd ON v.vendor_id = vd.id
    WHERE v.id = van_locations.van_id AND vd.user_id = auth.uid()
  ));

-- ============ ADMIN_LOGS ============
CREATE TABLE IF NOT EXISTS admin_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action text NOT NULL,
  timestamp timestamptz DEFAULT now()
);
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_logs_all" ON admin_logs;
CREATE POLICY "admin_logs_all" ON admin_logs FOR ALL
  TO authenticated USING (EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

-- ============ INDEXES ============
CREATE INDEX IF NOT EXISTS idx_vendors_user ON vendors(user_id);
CREATE INDEX IF NOT EXISTS idx_vans_vendor ON vans(vendor_id);
CREATE INDEX IF NOT EXISTS idx_slots_van ON slots(van_id);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_van ON bookings(van_id);
CREATE INDEX IF NOT EXISTS idx_bookings_slot ON bookings(slot_id);
CREATE INDEX IF NOT EXISTS idx_reviews_booking ON reviews(booking_id);
CREATE INDEX IF NOT EXISTS idx_van_locations_van ON van_locations(van_id);

-- ============ AUTO-CREATE PROFILE ON SIGNUP ============
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'consumer')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
