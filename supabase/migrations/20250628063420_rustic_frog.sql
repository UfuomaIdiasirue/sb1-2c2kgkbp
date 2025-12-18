/*
  # Add Workplace Wellness Features

  1. New Tables
    - `workplace_activities` - Track workplace wellness activities
    - `work_breaks` - Schedule and track work breaks
    - `workplace_goals` - Set and track workplace wellness goals

  2. Security
    - Enable RLS on all new tables
    - Add policies for users to manage their own data
*/

-- Create workplace_activities table
CREATE TABLE IF NOT EXISTS workplace_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  activity_type text NOT NULL,
  activity_description text NOT NULL,
  duration_minutes integer NOT NULL,
  stress_level_before integer NOT NULL,
  stress_level_after integer NOT NULL,
  completed boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create work_breaks table
CREATE TABLE IF NOT EXISTS work_breaks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  break_type text NOT NULL,
  duration_minutes integer NOT NULL,
  scheduled_time text,
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create workplace_goals table
CREATE TABLE IF NOT EXISTS workplace_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  goal_title text NOT NULL,
  goal_description text DEFAULT '',
  target_date date,
  progress integer DEFAULT 0,
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE workplace_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_breaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE workplace_goals ENABLE ROW LEVEL SECURITY;

-- Create policies for workplace_activities
CREATE POLICY "Users can manage own workplace activities"
  ON workplace_activities
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create policies for work_breaks
CREATE POLICY "Users can manage own work breaks"
  ON work_breaks
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create policies for workplace_goals
CREATE POLICY "Users can manage own workplace goals"
  ON workplace_goals
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX idx_workplace_activities_user_id ON workplace_activities(user_id);
CREATE INDEX idx_work_breaks_user_id ON work_breaks(user_id);
CREATE INDEX idx_workplace_goals_user_id ON workplace_goals(user_id);