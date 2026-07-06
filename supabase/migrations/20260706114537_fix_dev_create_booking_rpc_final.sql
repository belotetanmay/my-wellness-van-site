/*
# Fix dev_create_booking RPC function signature

Update the function to:
1. Accept all marketplace inputs with exact parameter names
2. Insert vendor_id into bookings table
3. Set status to 'pending' by default
*/

DROP FUNCTION IF EXISTS dev_create_booking(uuid, uuid, uuid, text, integer);

CREATE OR REPLACE FUNCTION dev_create_booking(
  p_user_id uuid,
  p_slot_id uuid,
  p_van_id uuid,
  p_tier text,
  p_price_paid integer,
  p_vendor_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_booking_id uuid;
BEGIN
  -- Insert booking with all parameters including vendor_id
  INSERT INTO bookings (user_id, slot_id, van_id, tier, price_paid, status, vendor_id, created_at)
  VALUES (p_user_id, p_slot_id, p_van_id, p_tier, p_price_paid, 'pending', p_vendor_id, now())
  RETURNING id INTO v_booking_id;

  -- Try to decrement slot availability if the function exists
  BEGIN
    PERFORM decrement_slot_count(p_slot_id);
  EXCEPTION WHEN OTHERS THEN
    -- Ignore if function doesn't exist
    NULL;
  END;

  RETURN v_booking_id;
END;
$$;