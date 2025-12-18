/*
  # Wellness Buddy System

  1. New Tables
    - `buddy_profiles` - User wellness buddy preferences and goals
    - `buddy_matches` - AI-suggested matches between users
    - `buddy_partnerships` - Active buddy relationships
    - `buddy_shared_goals` - Joint goals between buddies
    - `buddy_daily_tasks` - AI-generated daily tasks for buddies
    - `buddy_shared_activities` - Joint activities and progress
    - `buddy_conversations` - Chat between buddies
    - `buddy_ai_interactions` - AI conversations and recommendations

  2. Security
    - Enable RLS on all tables
    - Add policies for users to manage their own data
    - Add policies for buddies to see shared content
*/

-- Create buddy_profiles table
CREATE TABLE IF NOT EXISTS buddy_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  display_name text NOT NULL,
  age_range text DEFAULT '25-35',
  wellness_goals text[] DEFAULT '{}',
  preferred_activities text[] DEFAULT '{}',
  availability text DEFAULT 'flexible',
  timezone text DEFAULT 'UTC',
  experience_level text DEFAULT 'beginner',
  looking_for text DEFAULT 'accountability partner',
  bio text DEFAULT '',
  is_active boolean DEFAULT true,
  ai_preferences jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create buddy_matches table
CREATE TABLE IF NOT EXISTS buddy_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  matched_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  compatibility_score integer DEFAULT 0,
  ai_reasoning text DEFAULT '',
  match_status text DEFAULT 'suggested' CHECK (match_status IN ('suggested', 'sent', 'accepted', 'declined', 'expired')),
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  UNIQUE(user_id, matched_user_id)
);

-- Create buddy_partnerships table
CREATE TABLE IF NOT EXISTS buddy_partnerships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  user2_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  partnership_name text DEFAULT 'Wellness Journey Together',
  start_date date DEFAULT CURRENT_DATE,
  status text DEFAULT 'active' CHECK (status IN ('active', 'paused', 'ended')),
  shared_goals text[] DEFAULT '{}',
  partnership_settings jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  UNIQUE(user1_id, user2_id)
);

-- Create buddy_shared_goals table
CREATE TABLE IF NOT EXISTS buddy_shared_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partnership_id uuid REFERENCES buddy_partnerships(id) ON DELETE CASCADE NOT NULL,
  goal_title text NOT NULL,
  goal_description text DEFAULT '',
  goal_type text DEFAULT 'wellness',
  target_date date,
  progress_user1 integer DEFAULT 0,
  progress_user2 integer DEFAULT 0,
  target_value integer DEFAULT 100,
  is_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create buddy_daily_tasks table
CREATE TABLE IF NOT EXISTS buddy_daily_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partnership_id uuid REFERENCES buddy_partnerships(id) ON DELETE CASCADE NOT NULL,
  task_date date DEFAULT CURRENT_DATE,
  task_title text NOT NULL,
  task_description text DEFAULT '',
  task_type text DEFAULT 'wellness',
  ai_generated boolean DEFAULT true,
  completed_user1 boolean DEFAULT false,
  completed_user2 boolean DEFAULT false,
  completion_notes_user1 text DEFAULT '',
  completion_notes_user2 text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE(partnership_id, task_date, task_title)
);

-- Create buddy_shared_activities table
CREATE TABLE IF NOT EXISTS buddy_shared_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partnership_id uuid REFERENCES buddy_partnerships(id) ON DELETE CASCADE NOT NULL,
  activity_type text NOT NULL,
  activity_data jsonb NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  shared_with_buddy boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create buddy_conversations table
CREATE TABLE IF NOT EXISTS buddy_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partnership_id uuid REFERENCES buddy_partnerships(id) ON DELETE CASCADE NOT NULL,
  sender_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  message text NOT NULL,
  message_type text DEFAULT 'text' CHECK (message_type IN ('text', 'activity_share', 'goal_update', 'encouragement')),
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create buddy_ai_interactions table
CREATE TABLE IF NOT EXISTS buddy_ai_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  partnership_id uuid REFERENCES buddy_partnerships(id) ON DELETE CASCADE,
  interaction_type text DEFAULT 'chat',
  user_message text,
  ai_response text,
  context_data jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE buddy_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_partnerships ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_shared_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_shared_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_ai_interactions ENABLE ROW LEVEL SECURITY;

-- Policies for buddy_profiles
CREATE POLICY "Users can read all active buddy profiles"
  ON buddy_profiles
  FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Users can manage own buddy profile"
  ON buddy_profiles
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Policies for buddy_matches
CREATE POLICY "Users can read own matches"
  ON buddy_matches
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR matched_user_id = auth.uid());

CREATE POLICY "Users can create matches"
  ON buddy_matches
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own matches"
  ON buddy_matches
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() OR matched_user_id = auth.uid());

-- Policies for buddy_partnerships
CREATE POLICY "Users can read own partnerships"
  ON buddy_partnerships
  FOR SELECT
  TO authenticated
  USING (user1_id = auth.uid() OR user2_id = auth.uid());

CREATE POLICY "Users can create partnerships"
  ON buddy_partnerships
  FOR INSERT
  TO authenticated
  WITH CHECK (user1_id = auth.uid() OR user2_id = auth.uid());

CREATE POLICY "Users can update own partnerships"
  ON buddy_partnerships
  FOR UPDATE
  TO authenticated
  USING (user1_id = auth.uid() OR user2_id = auth.uid());

-- Policies for buddy_shared_goals
CREATE POLICY "Users can read partnership goals"
  ON buddy_shared_goals
  FOR SELECT
  TO authenticated
  USING (
    partnership_id IN (
      SELECT id FROM buddy_partnerships 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage partnership goals"
  ON buddy_shared_goals
  FOR ALL
  TO authenticated
  USING (
    partnership_id IN (
      SELECT id FROM buddy_partnerships 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  )
  WITH CHECK (
    partnership_id IN (
      SELECT id FROM buddy_partnerships 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

-- Policies for buddy_daily_tasks
CREATE POLICY "Users can read partnership tasks"
  ON buddy_daily_tasks
  FOR SELECT
  TO authenticated
  USING (
    partnership_id IN (
      SELECT id FROM buddy_partnerships 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage partnership tasks"
  ON buddy_daily_tasks
  FOR ALL
  TO authenticated
  USING (
    partnership_id IN (
      SELECT id FROM buddy_partnerships 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  )
  WITH CHECK (
    partnership_id IN (
      SELECT id FROM buddy_partnerships 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

-- Policies for buddy_shared_activities
CREATE POLICY "Users can read partnership activities"
  ON buddy_shared_activities
  FOR SELECT
  TO authenticated
  USING (
    partnership_id IN (
      SELECT id FROM buddy_partnerships 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

CREATE POLICY "Users can create partnership activities"
  ON buddy_shared_activities
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    partnership_id IN (
      SELECT id FROM buddy_partnerships 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

-- Policies for buddy_conversations
CREATE POLICY "Users can read partnership conversations"
  ON buddy_conversations
  FOR SELECT
  TO authenticated
  USING (
    partnership_id IN (
      SELECT id FROM buddy_partnerships 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

CREATE POLICY "Users can send messages in partnerships"
  ON buddy_conversations
  FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid() AND
    partnership_id IN (
      SELECT id FROM buddy_partnerships 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

CREATE POLICY "Users can update message read status"
  ON buddy_conversations
  FOR UPDATE
  TO authenticated
  USING (
    partnership_id IN (
      SELECT id FROM buddy_partnerships 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );

-- Policies for buddy_ai_interactions
CREATE POLICY "Users can read own AI interactions"
  ON buddy_ai_interactions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create AI interactions"
  ON buddy_ai_interactions
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_buddy_profiles_user_id ON buddy_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_buddy_profiles_active ON buddy_profiles(is_active);
CREATE INDEX IF NOT EXISTS idx_buddy_matches_user_id ON buddy_matches(user_id);
CREATE INDEX IF NOT EXISTS idx_buddy_matches_matched_user_id ON buddy_matches(matched_user_id);
CREATE INDEX IF NOT EXISTS idx_buddy_partnerships_users ON buddy_partnerships(user1_id, user2_id);
CREATE INDEX IF NOT EXISTS idx_buddy_daily_tasks_partnership_date ON buddy_daily_tasks(partnership_id, task_date);
CREATE INDEX IF NOT EXISTS idx_buddy_conversations_partnership ON buddy_conversations(partnership_id, created_at);