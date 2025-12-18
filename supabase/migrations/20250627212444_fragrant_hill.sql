/*
  # Fix Buddy Messages System

  1. Improvements
    - Add indexes for better performance
    - Optimize message retrieval
    - Fix potential issues with message insertion
    - Ensure proper security for message access

  2. Security
    - Ensure proper RLS policies are in place
    - Fix any potential security issues
*/

-- Create additional indexes for better performance
CREATE INDEX IF NOT EXISTS idx_buddy_messages_sender_id ON buddy_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_buddy_messages_is_read ON buddy_messages(is_read);

-- Ensure proper RLS policies
DROP POLICY IF EXISTS "buddy_messages_select_connection" ON buddy_messages;
DROP POLICY IF EXISTS "buddy_messages_insert_connection" ON buddy_messages;
DROP POLICY IF EXISTS "buddy_messages_update_connection" ON buddy_messages;

-- Recreate policies with proper security
CREATE POLICY "buddy_messages_select_connection"
  ON buddy_messages FOR SELECT
  TO authenticated
  USING (
    connection_id IN (
      SELECT id FROM buddy_connections 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

CREATE POLICY "buddy_messages_insert_connection"
  ON buddy_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid() AND
    connection_id IN (
      SELECT id FROM buddy_connections 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

CREATE POLICY "buddy_messages_update_connection"
  ON buddy_messages FOR UPDATE
  TO authenticated
  USING (
    connection_id IN (
      SELECT id FROM buddy_connections 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

-- Add a comment to document the purpose of this migration
COMMENT ON TABLE buddy_messages IS 'Real-time chat messages between wellness buddies';