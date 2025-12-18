/*
  # Rebuild Paired Relationships System

  1. Drop and recreate relationship tables with proper structure
  2. Add support for two partners' responses
  3. Fix sharing functionality
  4. Add notification support for quests and break timers

  1. New Tables
    - `relationship_sessions` - Main session for both partners
    - `partner_responses` - Individual responses from each partner
    - `shared_sessions` - Shareable session links
    - `notification_subscriptions` - Push notification endpoints
    - `daily_quest_completions` - Daily quest completion tracking

  2. Security
    - Enable RLS on all tables
    - Add proper policies for data access
*/

-- Drop existing tables to rebuild
DROP TABLE IF EXISTS shared_relationship_responses CASCADE;
DROP TABLE IF EXISTS user_relationship_responses CASCADE;
DROP TABLE IF EXISTS relationship_prompts CASCADE;

-- Create relationship_prompts table
CREATE TABLE relationship_prompts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL CHECK (category IN ('dating', 'married', 'co-founder')),
  prompt_type text NOT NULL CHECK (prompt_type IN ('question', 'quiz', 'activity')),
  content jsonb NOT NULL,
  difficulty_level text DEFAULT 'easy' CHECK (difficulty_level IN ('easy', 'medium', 'deep')),
  estimated_time_minutes integer DEFAULT 10,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create relationship_sessions table (for both partners)
CREATE TABLE relationship_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_id uuid REFERENCES relationship_prompts(id) ON DELETE CASCADE NOT NULL,
  session_name text NOT NULL,
  relationship_type text NOT NULL CHECK (relationship_type IN ('dating', 'married', 'co-founder')),
  partner1_name text NOT NULL,
  partner2_name text NOT NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  is_completed boolean DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create partner_responses table
CREATE TABLE partner_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES relationship_sessions(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  partner_name text NOT NULL,
  response_data jsonb NOT NULL,
  completed_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(session_id, user_id)
);

-- Create shared_sessions table
CREATE TABLE shared_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES relationship_sessions(id) ON DELETE CASCADE NOT NULL,
  share_message text DEFAULT '',
  is_public boolean DEFAULT false,
  created_by uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create notification_subscriptions table
CREATE TABLE notification_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  endpoint text NOT NULL,
  p256dh text NOT NULL,
  auth text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, endpoint)
);

-- Create daily_quest_completions table
CREATE TABLE daily_quest_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  quest_id uuid REFERENCES user_quests(id) ON DELETE CASCADE NOT NULL,
  completion_date date DEFAULT CURRENT_DATE,
  completed boolean DEFAULT false,
  completion_reason text DEFAULT '',
  reminder_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, quest_id, completion_date)
);

-- Create break_timer_sessions table
CREATE TABLE break_timer_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  duration_minutes integer NOT NULL,
  start_time timestamptz DEFAULT now(),
  end_time timestamptz,
  notification_sent boolean DEFAULT false,
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE relationship_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE relationship_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_quest_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE break_timer_sessions ENABLE ROW LEVEL SECURITY;

-- Policies for relationship_prompts
CREATE POLICY "Anyone can read active relationship prompts"
  ON relationship_prompts
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Policies for relationship_sessions
CREATE POLICY "Users can read own sessions"
  ON relationship_sessions
  FOR SELECT
  TO authenticated
  USING (created_by = auth.uid());

CREATE POLICY "Users can create sessions"
  ON relationship_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Users can update own sessions"
  ON relationship_sessions
  FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- Policies for partner_responses
CREATE POLICY "Users can read responses from their sessions"
  ON partner_responses
  FOR SELECT
  TO authenticated
  USING (
    session_id IN (
      SELECT id FROM relationship_sessions WHERE created_by = auth.uid()
    ) OR user_id = auth.uid()
  );

CREATE POLICY "Users can insert own responses"
  ON partner_responses
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own responses"
  ON partner_responses
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Policies for shared_sessions
CREATE POLICY "Anyone can read public shared sessions"
  ON shared_sessions
  FOR SELECT
  TO anon, authenticated
  USING (is_public = true);

CREATE POLICY "Users can read own shared sessions"
  ON shared_sessions
  FOR SELECT
  TO authenticated
  USING (created_by = auth.uid());

CREATE POLICY "Users can create shared sessions"
  ON shared_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Users can update own shared sessions"
  ON shared_sessions
  FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- Policies for notification_subscriptions
CREATE POLICY "Users can manage own subscriptions"
  ON notification_subscriptions
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Policies for daily_quest_completions
CREATE POLICY "Users can manage own quest completions"
  ON daily_quest_completions
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Policies for break_timer_sessions
CREATE POLICY "Users can manage own break sessions"
  ON break_timer_sessions
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Insert sample relationship prompts
INSERT INTO relationship_prompts (title, description, category, prompt_type, content, difficulty_level, estimated_time_minutes) VALUES
('Getting to Know Each Other', 'Deep questions to understand your partner better', 'dating', 'question', '{"questions": ["What is your biggest dream in life?", "What makes you feel most loved?", "What is your biggest fear in relationships?", "How do you handle stress?", "What are your core values?"]}', 'medium', 20),
('Love Languages Quiz', 'Discover how you and your partner express and receive love', 'dating', 'quiz', '{"questions": [{"question": "How do you prefer to receive appreciation?", "options": ["Words of affirmation", "Quality time", "Physical touch", "Acts of service", "Receiving gifts"]}, {"question": "What makes you feel most connected to your partner?", "options": ["Deep conversations", "Spending time together", "Physical intimacy", "When they help you", "Thoughtful surprises"]}]}', 'easy', 15),
('Date Night Planning', 'Plan your perfect date together', 'dating', 'activity', '{"instructions": "Work together to plan a date that incorporates both of your interests and preferences.", "questions": ["What type of atmosphere do you both enjoy?", "What activities would you both find exciting?", "How can you make this date special for both of you?"]}', 'easy', 30),

('Marriage Check-In', 'Regular relationship maintenance questions', 'married', 'question', '{"questions": ["How can I better support you this week?", "What has been the highlight of our relationship recently?", "Is there anything you need more of from me?", "What are you most grateful for in our marriage?", "How can we improve our communication?"]}', 'medium', 25),
('Conflict Resolution Style', 'Understand how you both handle disagreements', 'married', 'quiz', '{"questions": [{"question": "When we disagree, I tend to:", "options": ["Want to talk it out immediately", "Need time to think before discussing", "Avoid the topic", "Get emotional", "Focus on finding solutions"]}, {"question": "I feel heard when:", "options": ["You listen without interrupting", "You acknowledge my feelings", "You work with me to solve the problem", "You give me space first", "You show physical affection"]}]}', 'medium', 20),
('Future Planning Session', 'Align on your shared future goals', 'married', 'activity', '{"instructions": "Create a vision board or written plan for your next 5 years together.", "questions": ["What are our shared goals for the next year?", "How do we want to grow as a couple?", "What dreams do we want to pursue together?"]}', 'deep', 45),

('Business Vision Alignment', 'Ensure you are aligned on company direction', 'co-founder', 'question', '{"questions": ["What does success look like for our company in 5 years?", "What are our non-negotiable values?", "How do we handle disagreements about business decisions?", "What are our individual strengths we bring to the partnership?", "How do we want to divide responsibilities?"]}', 'deep', 30),
('Work Style Assessment', 'Understand each other work preferences', 'co-founder', 'quiz', '{"questions": [{"question": "I work best when:", "options": ["I have clear deadlines", "I can work flexibly", "I collaborate closely", "I work independently", "I have regular check-ins"]}, {"question": "When making decisions, I prefer to:", "options": ["Analyze all data first", "Go with my gut", "Consult with others", "Move quickly", "Take time to reflect"]}]}', 'medium', 20),
('Quarterly Business Review', 'Regular business partnership check-in', 'co-founder', 'activity', '{"instructions": "Review your business metrics, goals, and partnership dynamics.", "questions": ["What has been working well in our partnership?", "Where can we improve our collaboration?", "Are we still aligned on our vision and values?"]}', 'medium', 60);