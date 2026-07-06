/*
# Update dev_create_booking to support vendor_id and pending status

Update the dev_create_booking function to:
1. Accept vendor_id parameter
2. Set default status to 'pending' instead of 'confirmed'
3. Insert vendor_id into the bookings table
*/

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
  INSERT INTO bookings (user_id, slot_id, van_id, tier, price_paid, status, vendor_id)
  VALUES (p_user_id, p_slot_id, p_van_id, p_tier, p_price_paid, 'pending', p_vendor_id)
  RETURNING id INTO v_booking_id;

  -- Try to decrement slot availability
  PERFORM decrement_slot_count(p_slot_id);

  RETURN v_booking_id;
END;
$$;