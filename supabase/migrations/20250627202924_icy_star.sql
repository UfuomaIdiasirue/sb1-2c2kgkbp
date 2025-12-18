/*
  # Fix Wellness Buddy System Migration

  1. Drop existing tables and policies to avoid conflicts
  2. Create new wellness buddy system tables
  3. Set up proper RLS policies
  4. Create performance indexes
*/

-- Drop existing tables and policies if they exist
DROP POLICY IF EXISTS "Users can manage own AI chats" ON buddy_ai_chat;
DROP POLICY IF EXISTS "Users can create activities in their connections" ON buddy_activities;
DROP POLICY IF EXISTS "Users can view activities in their connections" ON buddy_activities;
DROP POLICY IF EXISTS "Users can manage goals in their connections" ON shared_wellness_goals;
DROP POLICY IF EXISTS "Users can update message read status" ON buddy_messages;
DROP POLICY IF EXISTS "Users can send messages in their connections" ON buddy_messages;
DROP POLICY IF EXISTS "Users can view messages in their connections" ON buddy_messages;
DROP POLICY IF EXISTS "Users can update their connections" ON buddy_connections;
DROP POLICY IF EXISTS "Users can create connections" ON buddy_connections;
DROP POLICY IF EXISTS "Users can view their connections" ON buddy_connections;
DROP POLICY IF EXISTS "Users can update match status" ON buddy_matches;
DROP POLICY IF EXISTS "Users can create matches" ON buddy_matches;
DROP POLICY IF EXISTS "Users can view their matches" ON buddy_matches;
DROP POLICY IF EXISTS "Users can manage own profile" ON wellness_buddy_profiles;
DROP POLICY IF EXISTS "Users can view all active profiles for matching" ON wellness_buddy_profiles;

-- Drop existing indexes
DROP INDEX IF EXISTS idx_buddy_ai_chat_user;
DROP INDEX IF EXISTS idx_buddy_activities_connection;
DROP INDEX IF EXISTS idx_shared_wellness_goals_connection;
DROP INDEX IF EXISTS idx_buddy_messages_connection;
DROP INDEX IF EXISTS idx_buddy_connections_users;
DROP INDEX IF EXISTS idx_buddy_matches_status;
DROP INDEX IF EXISTS idx_buddy_matches_matched_user_id;
DROP INDEX IF EXISTS idx_buddy_matches_user_id;
DROP INDEX IF EXISTS idx_wellness_buddy_profiles_active;
DROP INDEX IF EXISTS idx_wellness_buddy_profiles_user_id;

-- Drop existing tables
DROP TABLE IF EXISTS buddy_ai_chat CASCADE;
DROP TABLE IF EXISTS buddy_activities CASCADE;
DROP TABLE IF EXISTS shared_wellness_goals CASCADE;
DROP TABLE IF EXISTS buddy_messages CASCADE;
DROP TABLE IF EXISTS buddy_connections CASCADE;
DROP TABLE IF EXISTS buddy_matches CASCADE;
DROP TABLE IF EXISTS wellness_buddy_profiles CASCADE;

-- Create wellness_buddy_profiles table
CREATE TABLE wellness_buddy_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  display_name text NOT NULL,
  age_range text NOT NULL,
  location text,
  wellness_goals text[] NOT NULL DEFAULT '{}',
  preferred_activities text[] NOT NULL DEFAULT '{}',
  experience_level text NOT NULL CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
  availability text NOT NULL,
  looking_for text NOT NULL,
  personality_traits text[] DEFAULT '{}',
  bio text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create buddy_matches table
CREATE TABLE buddy_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  matched_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  compatibility_score integer NOT NULL CHECK (compatibility_score >= 0 AND compatibility_score <= 100),
  match_reasoning text NOT NULL,
  shared_goals text[] DEFAULT '{}',
  shared_activities text[] DEFAULT '{}',
  match_status text DEFAULT 'pending' CHECK (match_status IN ('pending', 'sent', 'accepted', 'declined', 'expired')),
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  UNIQUE(user_id, matched_user_id)
);

-- Create buddy_connections table
CREATE TABLE buddy_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  user2_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  connection_name text NOT NULL,
  status text DEFAULT 'active' CHECK (status IN ('active', 'paused', 'ended')),
  started_at timestamptz DEFAULT now(),
  connection_settings jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  UNIQUE(user1_id, user2_id)
);

-- Create buddy_messages table
CREATE TABLE buddy_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id uuid REFERENCES buddy_connections(id) ON DELETE CASCADE NOT NULL,
  sender_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  message_text text NOT NULL,
  message_type text DEFAULT 'text' CHECK (message_type IN ('text', 'goal_share', 'activity_share', 'encouragement')),
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create shared_wellness_goals table
CREATE TABLE shared_wellness_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id uuid REFERENCES buddy_connections(id) ON DELETE CASCADE NOT NULL,
  goal_title text NOT NULL,
  goal_description text DEFAULT '',
  goal_category text NOT NULL,
  target_date date,
  user1_progress integer DEFAULT 0 CHECK (user1_progress >= 0 AND user1_progress <= 100),
  user2_progress integer DEFAULT 0 CHECK (user2_progress >= 0 AND user2_progress <= 100),
  is_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create buddy_activities table
CREATE TABLE buddy_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id uuid REFERENCES buddy_connections(id) ON DELETE CASCADE NOT NULL,
  activity_type text NOT NULL,
  activity_title text NOT NULL,
  activity_description text DEFAULT '',
  activity_data jsonb DEFAULT '{}',
  shared_by uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create buddy_ai_chat table
CREATE TABLE buddy_ai_chat (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  connection_id uuid REFERENCES buddy_connections(id) ON DELETE CASCADE,
  user_message text NOT NULL,
  ai_response text NOT NULL,
  chat_context text DEFAULT 'general',
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE wellness_buddy_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_wellness_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_ai_chat ENABLE ROW LEVEL SECURITY;

-- RLS Policies for wellness_buddy_profiles
CREATE POLICY "wellness_buddy_profiles_select_active"
  ON wellness_buddy_profiles FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "wellness_buddy_profiles_manage_own"
  ON wellness_buddy_profiles FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for buddy_matches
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

-- RLS Policies for buddy_connections
CREATE POLICY "buddy_connections_select_own"
  ON buddy_connections FOR SELECT
  TO authenticated
  USING (user1_id = auth.uid() OR user2_id = auth.uid());

CREATE POLICY "buddy_connections_insert_own"
  ON buddy_connections FOR INSERT
  TO authenticated
  WITH CHECK (user1_id = auth.uid() OR user2_id = auth.uid());

CREATE POLICY "buddy_connections_update_own"
  ON buddy_connections FOR UPDATE
  TO authenticated
  USING (user1_id = auth.uid() OR user2_id = auth.uid());

-- RLS Policies for buddy_messages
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

-- RLS Policies for shared_wellness_goals
CREATE POLICY "shared_wellness_goals_manage_connection"
  ON shared_wellness_goals FOR ALL
  TO authenticated
  USING (
    connection_id IN (
      SELECT id FROM buddy_connections 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  )
  WITH CHECK (
    connection_id IN (
      SELECT id FROM buddy_connections 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

-- RLS Policies for buddy_activities
CREATE POLICY "buddy_activities_select_connection"
  ON buddy_activities FOR SELECT
  TO authenticated
  USING (
    connection_id IN (
      SELECT id FROM buddy_connections 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

CREATE POLICY "buddy_activities_insert_connection"
  ON buddy_activities FOR INSERT
  TO authenticated
  WITH CHECK (
    shared_by = auth.uid() AND
    connection_id IN (
      SELECT id FROM buddy_connections 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

-- RLS Policies for buddy_ai_chat
CREATE POLICY "buddy_ai_chat_manage_own"
  ON buddy_ai_chat FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create indexes for performance
CREATE INDEX idx_wellness_buddy_profiles_user_id ON wellness_buddy_profiles(user_id);
CREATE INDEX idx_wellness_buddy_profiles_active ON wellness_buddy_profiles(is_active);
CREATE INDEX idx_buddy_matches_user_id ON buddy_matches(user_id);
CREATE INDEX idx_buddy_matches_matched_user_id ON buddy_matches(matched_user_id);
CREATE INDEX idx_buddy_matches_status ON buddy_matches(match_status);
CREATE INDEX idx_buddy_connections_users ON buddy_connections(user1_id, user2_id);
CREATE INDEX idx_buddy_messages_connection ON buddy_messages(connection_id, created_at);
CREATE INDEX idx_shared_wellness_goals_connection ON shared_wellness_goals(connection_id);
CREATE INDEX idx_buddy_activities_connection ON buddy_activities(connection_id, created_at);
CREATE INDEX idx_buddy_ai_chat_user ON buddy_ai_chat(user_id, created_at);