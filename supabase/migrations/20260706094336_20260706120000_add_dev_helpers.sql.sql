-- Helper function for dev mode: decrement slot count without auth check
CREATE OR REPLACE FUNCTION decrement_slot_count(p_slot_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE slots SET available_count = GREATEST(0, available_count - 1) WHERE id = p_slot_id;
END;
$$;

-- Dev mode booking function (bypasses auth.uid() check)
CREATE OR REPLACE FUNCTION dev_create_booking(
  p_user_id uuid,
  p_slot_id uuid,
  p_van_id uuid,
  p_tier text,
  p_price_paid integer
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_booking_id uuid;
BEGIN
  -- Create booking
  INSERT INTO bookings (user_id, van_id, slot_id, tier, price_paid, status)
  VALUES (p_user_id, p_van_id, p_slot_id, p_tier, p_price_paid, 'confirmed')
  RETURNING id INTO v_booking_id;

  -- Save session preferences
  INSERT INTO session_preferences (booking_id, aromatherapy, lighting, audio)
  VALUES (v_booking_id, '', '', '');

  -- Decrement slot count
  UPDATE slots SET available_count = GREATEST(0, available_count - 1) WHERE id = p_slot_id;

  RETURN v_booking_id;
END;
$$;