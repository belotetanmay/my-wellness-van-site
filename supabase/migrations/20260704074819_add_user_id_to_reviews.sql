
-- Add user_id to reviews for direct user-review relationships
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Make booking_id optional (reviews can be standalone)
ALTER TABLE reviews ALTER COLUMN booking_id DROP NOT NULL;

-- Enable RLS if not already
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "select_reviews" ON reviews;
DROP POLICY IF EXISTS "insert_reviews" ON reviews;
DROP POLICY IF EXISTS "update_reviews" ON reviews;
DROP POLICY IF EXISTS "delete_reviews" ON reviews;

-- Anyone can read reviews (public)
CREATE POLICY "select_reviews" ON reviews FOR SELECT
  TO anon, authenticated USING (true);

-- Authenticated users can insert their own reviews
CREATE POLICY "insert_reviews" ON reviews FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Users can update their own reviews
CREATE POLICY "update_reviews" ON reviews FOR UPDATE
  TO authenticated USING (auth.uid() = user_id);

-- Users can delete their own reviews
CREATE POLICY "delete_reviews" ON reviews FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Add RLS to newsletter_subscribers if not enabled
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "insert_subscribers" ON newsletter_subscribers;
DROP POLICY IF EXISTS "select_subscribers" ON newsletter_subscribers;

CREATE POLICY "insert_subscribers" ON newsletter_subscribers FOR INSERT
  TO anon, authenticated WITH CHECK (true);

CREATE POLICY "select_subscribers" ON newsletter_subscribers FOR SELECT
  TO anon, authenticated USING (true);
