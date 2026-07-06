-- Make vendor_id nullable on vans so we can seed system-owned vans
-- without requiring a real auth user / vendor profile
ALTER TABLE vans ALTER COLUMN vendor_id DROP NOT NULL;

-- Create 5 active vans across Mumbai, Delhi NCR, and Bangalore (system-owned, no vendor)
INSERT INTO vans (id, vendor_id, name, city, area, status, lat, lng, tags)
VALUES
  ('00000000-0000-0000-0000-000000000010',
   NULL,
   'Nivara Van 01 — Bandra', 'Mumbai', 'Bandra / Juhu', 'active',
   19.0596, 72.8295, ARRAY['premium', 'aromatherapy', 'chromotherapy']),
  ('00000000-0000-0000-0000-000000000011',
   NULL,
   'Nivara Van 02 — Powai', 'Mumbai', 'Powai', 'active',
   19.1176, 72.9060, ARRAY['premium', 'binaural']),
  ('00000000-0000-0000-0000-000000000012',
   NULL,
   'Nivara Van 03 — Gurgaon', 'Delhi NCR', 'Gurgaon', 'active',
   28.4595, 77.0266, ARRAY['premium', 'aromatherapy']),
  ('00000000-0000-0000-0000-000000000013',
   NULL,
   'Nivara Van 04 — Indiranagar', 'Bangalore', 'Indiranagar', 'active',
   12.9719, 77.6412, ARRAY['premium', 'chromotherapy', 'binaural']),
  ('00000000-0000-0000-0000-000000000014',
   NULL,
   'Nivara Van 05 — Koramangala', 'Bangalore', 'Koramangala', 'active',
   12.9352, 77.6245, ARRAY['premium', 'aromatherapy'])
ON CONFLICT (id) DO NOTHING;

-- Create slots for each van × tier × time-of-day
-- 5 vans × 3 tiers × 4 time slots = 60 slot rows
-- Each slot starts with available_count = 4, total_count = 4
-- datetime is set to today + time-of-day offset
INSERT INTO slots (van_id, tier, time_of_day, datetime, total_count, available_count)
SELECT
  v.id,
  t.tier,
  tod.time_of_day,
  (CURRENT_DATE + CASE tod.time_of_day
    WHEN 'morning' THEN INTERVAL '8 hours'
    WHEN 'afternoon' THEN INTERVAL '13 hours'
    WHEN 'evening' THEN INTERVAL '18 hours'
    WHEN 'night' THEN INTERVAL '21 hours'
  END)::timestamptz,
  4,
  4
FROM vans v
CROSS JOIN (VALUES ('15min'), ('30min'), ('45min')) AS t(tier)
CROSS JOIN (VALUES ('morning'), ('afternoon'), ('evening'), ('night')) AS tod(time_of_day)
WHERE v.status = 'active'
ON CONFLICT DO NOTHING;
