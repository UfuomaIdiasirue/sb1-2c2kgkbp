/*
  # Optimize Real-time Chat Performance

  1. New Indexes
    - Add indexes to improve real-time chat performance
    - Optimize query performance for message retrieval
    - Ensure proper security for real-time subscriptions

  2. Security
    - Ensure proper RLS policies for real-time messaging
    - Add comment to document real-time functionality
*/

-- Create additional indexes for better performance
CREATE INDEX IF NOT EXISTS idx_buddy_messages_sender_id ON buddy_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_buddy_messages_is_read ON buddy_messages(is_read);
CREATE INDEX IF NOT EXISTS idx_buddy_messages_connection_created ON buddy_messages(connection_id, created_at DESC);

-- Add comment to document real-time functionality
COMMENT ON TABLE buddy_messages IS 'Real-time chat messages between wellness buddies';

-- Ensure proper RLS policies for real-time messaging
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