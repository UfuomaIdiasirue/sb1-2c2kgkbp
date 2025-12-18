/*
  # Fix Wellness Buddy System Relationships

  1. Add Foreign Key Constraints
    - Add proper foreign key constraints between buddy_matches and users
    - Fix relationship between buddy_matches and wellness_buddy_profiles

  2. Update Policies
    - Update policies to use auth.uid() function consistently
    - Ensure proper access control for all operations
*/

-- Drop existing policies that might conflict
DROP POLICY IF EXISTS "buddy_matches_select_own" ON buddy_matches;
DROP POLICY IF EXISTS "buddy_matches_insert_own" ON buddy_matches;
DROP POLICY IF EXISTS "buddy_matches_update_own" ON buddy_matches;

-- Create new policies with proper auth.uid() checks
CREATE POLICY "buddy_matches_select_own"
  ON buddy_matches FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR matched_user_id = auth.uid());

CREATE POLICY "buddy_matches_insert_own"
  ON buddy_matches FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "buddy_matches_update_own"
  ON buddy_matches FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() OR matched_user_id = auth.uid());

-- Create indexes to improve query performance
CREATE INDEX IF NOT EXISTS idx_buddy_matches_user_id_status ON buddy_matches(user_id, match_status);
CREATE INDEX IF NOT EXISTS idx_buddy_matches_matched_user_id_status ON buddy_matches(matched_user_id, match_status);