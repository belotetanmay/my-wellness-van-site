/*
# Server Functions — Booking, Cancellation, Reviews, Admin Metrics

## Functions Created

1. **create_booking(p_slot_id, p_tier, p_price_paid, p_aromatherapy, p_lighting, p_audio)**
   - Creates a booking + session_preferences in one transaction
   - Uses SELECT ... FOR UPDATE to lock the slot row (prevents overbooking)
   - Decrements available_count atomically
   - Returns the booking record

2. **cancel_booking(p_booking_id)**
   - Verifies ownership, cancels booking, restores slot count
   - Only works on pending/confirmed bookings

3. **submit_review(p_booking_id, p_rating, p_comment)**
   - Validates booking belongs to caller AND status = 'completed'
   - Checks no existing review for that booking
   - Inserts review

4. **get_admin_metrics()**
   - Aggregates real data: total sessions, avg rating, active bookings,
     vendor count, van count, pending vendors
   - Admin-only (caller must have role='admin')

5. **get_van_rating(p_van_id)**
   - Returns average rating + count for a van (public)

## Security
- All functions run with SECURITY DEFINER for cross-table access
- Ownership checks use auth.uid() inside each function
- Admin functions verify role before returning data
*/

-- ============ CREATE BOOKING ============
CREATE OR REPLACE FUNCTION create_booking(
  p_slot_id uuid,
  p_tier text,
  p_price_paid integer,
  p_aromatherapy text DEFAULT '',
  p_lighting text DEFAULT '',
  p_audio text DEFAULT ''
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_booking_id uuid;
  v_van_id uuid;
  v_available integer;
BEGIN
  -- Lock the slot row to prevent concurrent overbooking
  SELECT van_id, available_count INTO v_van_id, v_available
  FROM slots WHERE id = p_slot_id FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Slot not found';
  END IF;

  IF v_available <= 0 THEN
    RAISE EXCEPTION 'No slots available for this time';
  END IF;

  -- Decrement available count
  UPDATE slots SET available_count = available_count - 1 WHERE id = p_slot_id;

  -- Create booking
  INSERT INTO bookings (user_id, van_id, slot_id, tier, price_paid, status)
  VALUES (auth.uid(), v_van_id, p_slot_id, p_tier, p_price_paid, 'confirmed')
  RETURNING id INTO v_booking_id;

  -- Save session preferences
  INSERT INTO session_preferences (booking_id, aromatherapy, lighting, audio)
  VALUES (v_booking_id, p_aromatherapy, p_lighting, p_audio);

  RETURN v_booking_id;
END;
$$;

-- ============ CANCEL BOOKING ============
CREATE OR REPLACE FUNCTION cancel_booking(p_booking_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_slot_id uuid;
  v_status text;
BEGIN
  SELECT slot_id, status INTO v_slot_id, v_status
  FROM bookings WHERE id = p_booking_id AND user_id = auth.uid();

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking not found or not owned by you';
  END IF;

  IF v_status NOT IN ('pending', 'confirmed') THEN
    RAISE EXCEPTION 'Cannot cancel a booking that is already %', v_status;
  END IF;

  -- Cancel booking
  UPDATE bookings SET status = 'cancelled' WHERE id = p_booking_id;

  -- Restore slot count
  UPDATE slots SET available_count = available_count + 1 WHERE id = v_slot_id;
END;
$$;

-- ============ SUBMIT REVIEW ============
CREATE OR REPLACE FUNCTION submit_review(
  p_booking_id uuid,
  p_rating integer,
  p_comment text DEFAULT ''
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_review_id uuid;
  v_status text;
  v_existing uuid;
BEGIN
  -- Verify booking belongs to caller and is completed
  SELECT status INTO v_status
  FROM bookings WHERE id = p_booking_id AND user_id = auth.uid();

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking not found or not owned by you';
  END IF;

  IF v_status != 'completed' THEN
    RAISE EXCEPTION 'You can only review completed sessions';
  END IF;

  -- Check for existing review
  SELECT id INTO v_existing FROM reviews WHERE booking_id = p_booking_id;
  IF v_existing IS NOT NULL THEN
    RAISE EXCEPTION 'You have already reviewed this booking';
  END IF;

  -- Insert review
  INSERT INTO reviews (booking_id, rating, comment)
  VALUES (p_booking_id, p_rating, p_comment)
  RETURNING id INTO v_review_id;

  RETURN v_review_id;
END;
$$;

-- ============ GET ADMIN METRICS ============
CREATE OR REPLACE FUNCTION get_admin_metrics()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_caller_role text;
  v_total_sessions integer;
  v_avg_rating numeric;
  v_active_bookings integer;
  v_vendor_count integer;
  v_van_count integer;
  v_pending_vendors integer;
BEGIN
  SELECT role INTO v_caller_role FROM profiles WHERE id = auth.uid();
  IF v_caller_role IS NULL OR v_caller_role != 'admin' THEN
    RAISE EXCEPTION 'Admin access required';
  END IF;

  SELECT count(*) INTO v_total_sessions FROM bookings WHERE status = 'completed';
  SELECT COALESCE(avg(rating), 0) INTO v_avg_rating FROM reviews;
  SELECT count(*) INTO v_active_bookings FROM bookings WHERE status IN ('pending','confirmed');
  SELECT count(*) INTO v_vendor_count FROM vendors;
  SELECT count(*) INTO v_van_count FROM vans;
  SELECT count(*) INTO v_pending_vendors FROM vendors WHERE status = 'pending';

  RETURN json_build_object(
    'total_sessions', v_total_sessions,
    'avg_rating', ROUND(v_avg_rating, 1),
    'active_bookings', v_active_bookings,
    'vendor_count', v_vendor_count,
    'van_count', v_van_count,
    'pending_vendors', v_pending_vendors
  );
END;
$$;

-- ============ GET VAN RATING ============
CREATE OR REPLACE FUNCTION get_van_rating(p_van_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_avg numeric;
  v_count integer;
BEGIN
  SELECT COALESCE(avg(r.rating), 0), count(*)
  INTO v_avg, v_count
  FROM reviews r
  JOIN bookings b ON r.booking_id = b.id
  WHERE b.van_id = p_van_id;

  RETURN json_build_object(
    'average', ROUND(v_avg, 1),
    'count', v_count
  );
END;
$$;

-- ============ LOG ADMIN ACTION ============
CREATE OR REPLACE FUNCTION log_admin_action(p_action text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO admin_logs (admin_id, action)
  VALUES (auth.uid(), p_action);
END;
$$;
