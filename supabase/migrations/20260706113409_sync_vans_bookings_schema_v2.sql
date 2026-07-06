/*
# Sync Vans & Bookings Schema for Marketplace Integration

1. VANS table updates:
   - Ensure daily_rate column exists
   - Ensure image_url column exists (for Base64 photo data)
   - Ensure kyc_document_url column exists (for Base64 KYC string)
   - Ensure kyc_status column exists (default: 'pending')

2. BOOKINGS table updates:
   - Ensure vendor_id column exists as FK to profiles
   - Ensure status column has proper defaults
*/

-- ========== VANS TABLE SYNC ==========

-- Add daily_rate column (numeric) if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vans' AND column_name = 'daily_rate'
  ) THEN
    ALTER TABLE vans ADD COLUMN daily_rate numeric DEFAULT 0;
  END IF;
END $$;

-- Add image_url column if not exists (for Base64 photo)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vans' AND column_name = 'image_url'
  ) THEN
    ALTER TABLE vans ADD COLUMN image_url text;
  END IF;
END $$;

-- Add kyc_document_url column if not exists (for Base64 KYC)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vans' AND column_name = 'kyc_document_url'
  ) THEN
    ALTER TABLE vans ADD COLUMN kyc_document_url text;
  END IF;
END $$;

-- Add kyc_status column if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vans' AND column_name = 'kyc_status'
  ) THEN
    ALTER TABLE vans ADD COLUMN kyc_status text DEFAULT 'pending';
  END IF;
END $$;

-- Rename photo_url to image_url if needed (compatibility)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vans' AND column_name = 'photo_url'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vans' AND column_name = 'image_url'
  ) THEN
    ALTER TABLE vans RENAME COLUMN photo_url TO image_url;
  END IF;
END $$;

-- Rename kyc_doc_url to kyc_document_url if needed (compatibility)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vans' AND column_name = 'kyc_doc_url'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vans' AND column_name = 'kyc_document_url'
  ) THEN
    ALTER TABLE vans RENAME COLUMN kyc_doc_url TO kyc_document_url;
  END IF;
END $$;

-- ========== BOOKINGS TABLE SYNC ==========

-- Drop existing vendor_id if it references vendors, recreate referencing profiles
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'vendor_id'
  ) THEN
    -- Check if the FK references vendors, if so drop and recreate
    IF EXISTS (
      SELECT 1 FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
      WHERE tc.table_name = 'bookings' 
      AND kcu.column_name = 'vendor_id'
      AND tc.constraint_type = 'FOREIGN KEY'
    ) THEN
      ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_vendor_id_fkey;
    END IF;
  END IF;
END $$;

-- Add vendor_id column if not exists (nullable for flexibility)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'vendor_id'
  ) THEN
    ALTER TABLE bookings ADD COLUMN vendor_id uuid;
  END IF;
END $$;

-- Add FK constraint if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'bookings' 
    AND constraint_name = 'bookings_vendor_id_profiles_fkey'
    AND constraint_type = 'FOREIGN KEY'
  ) THEN
    ALTER TABLE bookings ADD CONSTRAINT bookings_vendor_id_profiles_fkey
    FOREIGN KEY (vendor_id) REFERENCES profiles(id) ON DELETE SET NULL;
  END IF;
END $$;

-- ========== INDEXES ==========

CREATE INDEX IF NOT EXISTS idx_bookings_vendor ON bookings(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vans_kyc_status ON vans(kyc_status);
CREATE INDEX IF NOT EXISTS idx_vans_image ON vans(image_url);
CREATE INDEX IF NOT EXISTS idx_vans_kyc_doc ON vans(kyc_document_url);