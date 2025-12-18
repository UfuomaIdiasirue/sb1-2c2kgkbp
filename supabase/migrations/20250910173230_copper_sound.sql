/*
  # Fix Company Dashboard Schema

  1. New Tables
    - `companies` - Store company information
    - `company_employees` - Link employees to companies  
    - `employee_wellness_settings` - Control data sharing preferences
    - `company_challenges` - Company wellness challenges
    - `company_challenge_participants` - Track challenge participation

  2. Security
    - Enable RLS on all tables
    - Add policies for proper access control
    - Ensure data privacy and security

  3. Relationships
    - Proper foreign key constraints
    - Indexes for performance
*/

-- Create companies table
CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  admin_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_type text DEFAULT 'small_team',
  employee_limit integer DEFAULT 50,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

-- Companies policies
CREATE POLICY "Company admins can read own company"
  ON companies
  FOR SELECT
  TO authenticated
  USING (auth.uid() = admin_user_id);

CREATE POLICY "Users can create companies"
  ON companies
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = admin_user_id);

CREATE POLICY "Company admins can update own company"
  ON companies
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = admin_user_id)
  WITH CHECK (auth.uid() = admin_user_id);

-- Create company_employees table
CREATE TABLE IF NOT EXISTS company_employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text DEFAULT 'invited',
  department text DEFAULT '',
  position text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE(company_id, user_id)
);

ALTER TABLE company_employees ENABLE ROW LEVEL SECURITY;

-- Company employees policies
CREATE POLICY "Company admins can manage employees"
  ON company_employees
  FOR ALL
  TO authenticated
  USING (
    company_id IN (
      SELECT id FROM companies WHERE admin_user_id = auth.uid()
    )
  )
  WITH CHECK (
    company_id IN (
      SELECT id FROM companies WHERE admin_user_id = auth.uid()
    )
  );

CREATE POLICY "Users can read own employee record"
  ON company_employees
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own employee status"
  ON company_employees
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create employee_wellness_settings table
CREATE TABLE IF NOT EXISTS employee_wellness_settings (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  share_mood_data boolean DEFAULT false,
  share_activity_data boolean DEFAULT false,
  share_vent_data boolean DEFAULT false,
  share_gratitude_data boolean DEFAULT false,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE employee_wellness_settings ENABLE ROW LEVEL SECURITY;

-- Employee wellness settings policies
CREATE POLICY "Users can manage own wellness settings"
  ON employee_wellness_settings
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create company_challenges table
CREATE TABLE IF NOT EXISTS company_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  challenge_type text DEFAULT 'wellness',
  start_date date DEFAULT CURRENT_DATE,
  end_date date,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE company_challenges ENABLE ROW LEVEL SECURITY;

-- Company challenges policies
CREATE POLICY "Company members can read challenges"
  ON company_challenges
  FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM company_employees WHERE user_id = auth.uid()
      UNION
      SELECT id FROM companies WHERE admin_user_id = auth.uid()
    )
  );

CREATE POLICY "Company admins can manage challenges"
  ON company_challenges
  FOR ALL
  TO authenticated
  USING (
    company_id IN (
      SELECT id FROM companies WHERE admin_user_id = auth.uid()
    )
  )
  WITH CHECK (
    company_id IN (
      SELECT id FROM companies WHERE admin_user_id = auth.uid()
    )
  );

-- Create company_challenge_participants table
CREATE TABLE IF NOT EXISTS company_challenge_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id uuid NOT NULL REFERENCES company_challenges(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at timestamptz DEFAULT now(),
  progress integer DEFAULT 0,
  completed boolean DEFAULT false,
  UNIQUE(challenge_id, user_id)
);

ALTER TABLE company_challenge_participants ENABLE ROW LEVEL SECURITY;

-- Challenge participants policies
CREATE POLICY "Users can manage own participation"
  ON company_challenge_participants
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Company admins can view participants"
  ON company_challenge_participants
  FOR SELECT
  TO authenticated
  USING (
    challenge_id IN (
      SELECT cc.id FROM company_challenges cc
      JOIN companies c ON cc.company_id = c.id
      WHERE c.admin_user_id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_companies_admin ON companies(admin_user_id);
CREATE INDEX IF NOT EXISTS idx_company_employees_company ON company_employees(company_id);
CREATE INDEX IF NOT EXISTS idx_company_employees_user ON company_employees(user_id);
CREATE INDEX IF NOT EXISTS idx_company_challenges_company ON company_challenges(company_id);
CREATE INDEX IF NOT EXISTS idx_challenge_participants_challenge ON company_challenge_participants(challenge_id);
CREATE INDEX IF NOT EXISTS idx_challenge_participants_user ON company_challenge_participants(user_id);

-- Create analytics views for efficient querying
CREATE OR REPLACE VIEW company_mood_analytics AS
SELECT 
  ce.company_id,
  DATE(mc.created_at) as mood_date,
  AVG(
    CASE mc.mood_emoji
      WHEN '😢' THEN 1
      WHEN '😕' THEN 2
      WHEN '😐' THEN 3
      WHEN '😊' THEN 4
      WHEN '😄' THEN 5
      ELSE 3
    END
  ) as avg_mood,
  COUNT(*) as total_checkins
FROM mood_checkins mc
JOIN company_employees ce ON mc.user_id = ce.user_id
JOIN employee_wellness_settings ews ON mc.user_id = ews.user_id
WHERE ce.status = 'active' 
  AND ews.share_mood_data = true
  AND mc.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY ce.company_id, DATE(mc.created_at)
ORDER BY mood_date DESC;

-- RLS for analytics view
ALTER VIEW company_mood_analytics SET (security_invoker = true);

CREATE OR REPLACE VIEW company_activity_analytics AS
SELECT 
  ce.company_id,
  DATE(sca.created_at) as activity_date,
  COUNT(*) as total_activities,
  COUNT(CASE WHEN sca.completed THEN 1 END) as completed_activities,
  ROUND(
    COUNT(CASE WHEN sca.completed THEN 1 END)::numeric / 
    NULLIF(COUNT(*), 0) * 100, 2
  ) as completion_rate
FROM self_care_activities sca
JOIN company_employees ce ON sca.user_id = ce.user_id
JOIN employee_wellness_settings ews ON sca.user_id = ews.user_id
WHERE ce.status = 'active' 
  AND ews.share_activity_data = true
  AND sca.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY ce.company_id, DATE(sca.created_at)
ORDER BY activity_date DESC;

-- RLS for analytics view
ALTER VIEW company_activity_analytics SET (security_invoker = true);