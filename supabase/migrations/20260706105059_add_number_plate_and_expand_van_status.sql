/*
# Add number_plate column and expand van status options

1. Changes to `vans` table:
   - Add `number_plate` column (text, nullable) to store the vehicle registration plate.
   - Expand the `status` CHECK constraint to include 'on_trip' and 'maintenance' alongside 'active' and 'inactive'.
     This allows the vendor fleet inventory grid to display live availability states: Active, On Trip, Maintenance.
2. Data backfill:
   - Assign placeholder number plates to the 5 seeded system vans so the inventory grid has data to show.
3. Security:
   - No RLS policy changes. Existing policies remain intact.
*/

-- Add number_plate column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vans' AND column_name = 'number_plate'
  ) THEN
    ALTER TABLE vans ADD COLUMN number_plate text;
  END IF;
END $$;

-- Drop the old CHECK constraint and add the expanded one
ALTER TABLE vans DROP CONSTRAINT IF EXISTS vans_status_check;
ALTER TABLE vans ADD CONSTRAINT vans_status_check
  CHECK (status IN ('active', 'inactive', 'on_trip', 'maintenance'));

-- Backfill number plates for seeded system vans
UPDATE vans SET number_plate = 'MH01 AB 1001' WHERE id = '00000000-0000-0000-0000-000000000010' AND number_plate IS NULL;
UPDATE vans SET number_plate = 'MH01 AB 1002' WHERE id = '00000000-0000-0000-0000-000000000011' AND number_plate IS NULL;
UPDATE vans SET number_plate = 'DL01 AB 1003' WHERE id = '00000000-0000-0000-0000-000000000012' AND number_plate IS NULL;
UPDATE vans SET number_plate = 'KA01 AB 1004' WHERE id = '00000000-0000-0000-0000-000000000013' AND number_plate IS NULL;
UPDATE vans SET number_plate = 'KA01 AB 1005' WHERE id = '00000000-0000-0000-0000-000000000014' AND number_plate IS NULL;
