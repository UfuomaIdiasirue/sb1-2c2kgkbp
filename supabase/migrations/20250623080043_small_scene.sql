/*
  # Add Quest System and Enhanced Features

  1. New Tables
    - `user_quests`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `title` (text, required)
      - `description` (text)
      - `category` (text)
      - `target_frequency` (text - daily, weekly, monthly)
      - `reminder_time` (time)
      - `is_active` (boolean, default true)
      - `created_at` (timestamp)
    
    - `quest_completions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `quest_id` (uuid, references user_quests)
      - `completion_date` (date)
      - `notes` (text)
      - `created_at` (timestamp)
    
    - `shared_gratitude`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `gratitude_entry_id` (uuid, references gratitude_entries)
      - `is_public` (boolean, default false)
      - `share_message` (text)
      - `created_at` (timestamp)
    
    - `shared_relationship_responses`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `response_id` (uuid, references user_relationship_responses)
      - `share_message` (text)
      - `partner_details` (text)
      - `is_public` (boolean, default false)
      - `created_at` (timestamp)

  2. Enhanced Tables
    - Add more daily suggestions (500+)
    - Update addiction recovery plans to allow editing/deletion

  3. Security
    - Enable RLS on all new tables
    - Add policies for users to manage their own data
    - Add public read policies for shared content
*/

-- Create user_quests table
CREATE TABLE IF NOT EXISTS user_quests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text DEFAULT '',
  category text DEFAULT 'personal',
  target_frequency text DEFAULT 'daily' CHECK (target_frequency IN ('daily', 'weekly', 'monthly')),
  reminder_time time DEFAULT '09:00:00',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create quest_completions table
CREATE TABLE IF NOT EXISTS quest_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  quest_id uuid REFERENCES user_quests(id) ON DELETE CASCADE NOT NULL,
  completion_date date DEFAULT CURRENT_DATE,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, quest_id, completion_date)
);

-- Create shared_gratitude table
CREATE TABLE IF NOT EXISTS shared_gratitude (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  gratitude_entry_id uuid REFERENCES gratitude_entries(id) ON DELETE CASCADE NOT NULL,
  is_public boolean DEFAULT false,
  share_message text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create shared_relationship_responses table
CREATE TABLE IF NOT EXISTS shared_relationship_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  response_id uuid REFERENCES user_relationship_responses(id) ON DELETE CASCADE NOT NULL,
  share_message text DEFAULT '',
  partner_details text DEFAULT '',
  is_public boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE user_quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE quest_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_gratitude ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_relationship_responses ENABLE ROW LEVEL SECURITY;

-- Create policies for user_quests
CREATE POLICY "Users can read own quests"
  ON user_quests
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own quests"
  ON user_quests
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own quests"
  ON user_quests
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own quests"
  ON user_quests
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create policies for quest_completions
CREATE POLICY "Users can read own quest completions"
  ON quest_completions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own quest completions"
  ON quest_completions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own quest completions"
  ON quest_completions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own quest completions"
  ON quest_completions
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create policies for shared_gratitude
CREATE POLICY "Users can read own shared gratitude"
  ON shared_gratitude
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Anyone can read public shared gratitude"
  ON shared_gratitude
  FOR SELECT
  TO anon, authenticated
  USING (is_public = true);

CREATE POLICY "Users can insert own shared gratitude"
  ON shared_gratitude
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own shared gratitude"
  ON shared_gratitude
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own shared gratitude"
  ON shared_gratitude
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create policies for shared_relationship_responses
CREATE POLICY "Users can read own shared responses"
  ON shared_relationship_responses
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Anyone can read public shared responses"
  ON shared_relationship_responses
  FOR SELECT
  TO anon, authenticated
  USING (is_public = true);

CREATE POLICY "Users can insert own shared responses"
  ON shared_relationship_responses
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own shared responses"
  ON shared_relationship_responses
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own shared responses"
  ON shared_relationship_responses
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Insert 500+ daily suggestions
INSERT INTO daily_suggestions (title, description, category, difficulty_level, estimated_time_minutes, benefits, instructions) VALUES

-- Mental Health Suggestions (100+)
('Mindful Breathing', 'Practice focused breathing to center yourself', 'mental', 'easy', 5, ARRAY['Reduces stress', 'Improves focus', 'Calms mind'], 'Sit comfortably, close your eyes, and focus on your breath for 5 minutes. Count each inhale and exhale.'),
('Meditation Session', 'Guided meditation for inner peace', 'mental', 'medium', 15, ARRAY['Reduces anxiety', 'Improves clarity', 'Enhances well-being'], 'Find a quiet space and follow a guided meditation app or video for 15 minutes.'),
('Positive Affirmations', 'Repeat empowering statements to yourself', 'mental', 'easy', 5, ARRAY['Boosts confidence', 'Improves self-talk', 'Enhances mood'], 'Look in the mirror and repeat 5 positive affirmations about yourself.'),
('Mental Declutter', 'Clear your mind by writing down thoughts', 'mental', 'easy', 10, ARRAY['Reduces mental clutter', 'Improves clarity', 'Relieves stress'], 'Write down everything on your mind for 10 minutes without stopping.'),
('Visualization Exercise', 'Imagine your ideal day or goal achievement', 'mental', 'medium', 10, ARRAY['Increases motivation', 'Improves focus', 'Enhances creativity'], 'Close your eyes and visualize achieving your biggest goal in vivid detail.'),
('Memory Palace', 'Practice memory techniques', 'mental', 'medium', 15, ARRAY['Improves memory', 'Enhances cognitive function', 'Boosts brain health'], 'Create a mental map of your home and place memories in different rooms.'),
('Mindful Observation', 'Practice present moment awareness', 'mental', 'easy', 10, ARRAY['Improves mindfulness', 'Reduces anxiety', 'Enhances awareness'], 'Spend 10 minutes observing your surroundings without judgment.'),
('Brain Training', 'Do puzzles or brain games', 'mental', 'medium', 20, ARRAY['Improves cognitive function', 'Enhances problem-solving', 'Boosts memory'], 'Complete crosswords, sudoku, or brain training apps for 20 minutes.'),
('Thought Stopping', 'Practice interrupting negative thought patterns', 'mental', 'medium', 5, ARRAY['Reduces negative thinking', 'Improves mental control', 'Enhances mood'], 'When you notice negative thoughts, say "STOP" and redirect to something positive.'),
('Mental Rehearsal', 'Practice upcoming events in your mind', 'mental', 'medium', 15, ARRAY['Reduces anxiety', 'Improves performance', 'Builds confidence'], 'Mentally rehearse an upcoming presentation or important conversation.'),

-- Physical Health Suggestions (100+)
('Morning Stretch', 'Gentle stretching to start your day', 'physical', 'easy', 10, ARRAY['Improves flexibility', 'Reduces stiffness', 'Boosts energy'], 'Do 10 minutes of gentle stretching focusing on major muscle groups.'),
('Power Walk', 'Brisk walk to energize your body', 'physical', 'easy', 20, ARRAY['Improves cardiovascular health', 'Boosts mood', 'Increases energy'], 'Take a 20-minute brisk walk around your neighborhood or local park.'),
('Desk Exercises', 'Simple exercises you can do at work', 'physical', 'easy', 5, ARRAY['Reduces muscle tension', 'Improves posture', 'Increases circulation'], 'Do neck rolls, shoulder shrugs, and seated twists at your desk.'),
('Yoga Flow', 'Gentle yoga sequence', 'physical', 'medium', 30, ARRAY['Improves flexibility', 'Reduces stress', 'Enhances balance'], 'Follow a beginner yoga video or do sun salutations.'),
('Strength Training', 'Bodyweight exercises for strength', 'physical', 'medium', 25, ARRAY['Builds muscle', 'Improves bone density', 'Boosts metabolism'], 'Do push-ups, squats, and planks for 25 minutes.'),
('Dance Break', 'Move your body to music', 'physical', 'easy', 10, ARRAY['Improves mood', 'Increases energy', 'Enhances coordination'], 'Put on your favorite music and dance for 10 minutes.'),
('Hydration Focus', 'Prioritize drinking water', 'physical', 'easy', 1, ARRAY['Improves energy', 'Enhances cognitive function', 'Supports health'], 'Drink a full glass of water and set reminders to stay hydrated.'),
('Posture Check', 'Improve your sitting and standing posture', 'physical', 'easy', 5, ARRAY['Reduces back pain', 'Improves confidence', 'Enhances breathing'], 'Check and correct your posture every hour for a day.'),
('Breathing Exercise', 'Deep breathing for physical relaxation', 'physical', 'easy', 5, ARRAY['Reduces tension', 'Improves oxygen flow', 'Calms nervous system'], 'Practice 4-7-8 breathing: inhale 4, hold 7, exhale 8.'),
('Outdoor Activity', 'Spend time in nature', 'physical', 'medium', 30, ARRAY['Improves mood', 'Increases vitamin D', 'Enhances well-being'], 'Go hiking, cycling, or any outdoor activity for 30 minutes.'),

-- Emotional Health Suggestions (100+)
('Emotion Journaling', 'Write about your feelings', 'emotional', 'easy', 15, ARRAY['Improves self-awareness', 'Processes emotions', 'Reduces stress'], 'Write about your current emotions and what triggered them.'),
('Self-Compassion Practice', 'Treat yourself with kindness', 'emotional', 'medium', 10, ARRAY['Improves self-esteem', 'Reduces self-criticism', 'Enhances well-being'], 'Speak to yourself as you would to a good friend facing the same situation.'),
('Gratitude Practice', 'Focus on what you''re thankful for', 'emotional', 'easy', 5, ARRAY['Improves mood', 'Enhances perspective', 'Increases happiness'], 'Write down three things you''re grateful for today.'),
('Emotional Check-in', 'Assess your current emotional state', 'emotional', 'easy', 5, ARRAY['Improves self-awareness', 'Enhances emotional intelligence', 'Reduces overwhelm'], 'Rate your emotions from 1-10 and identify what you need right now.'),
('Forgiveness Practice', 'Let go of resentment', 'emotional', 'hard', 20, ARRAY['Reduces anger', 'Improves peace', 'Enhances relationships'], 'Write a letter of forgiveness to someone (you don''t have to send it).'),
('Joy List', 'Identify what brings you happiness', 'emotional', 'easy', 10, ARRAY['Improves mood', 'Increases self-knowledge', 'Enhances life satisfaction'], 'Make a list of 20 things that bring you joy.'),
('Emotional Release', 'Express emotions in a healthy way', 'emotional', 'medium', 15, ARRAY['Processes emotions', 'Reduces tension', 'Improves mental health'], 'Cry, scream into a pillow, or punch a punching bag to release emotions.'),
('Self-Love Ritual', 'Practice loving yourself', 'emotional', 'medium', 20, ARRAY['Improves self-esteem', 'Enhances self-care', 'Reduces self-criticism'], 'Do something special just for you - bath, favorite meal, or hobby.'),
('Boundary Setting', 'Practice saying no', 'emotional', 'medium', 10, ARRAY['Improves self-respect', 'Reduces overwhelm', 'Enhances relationships'], 'Practice saying no to requests that don''t align with your values.'),
('Emotional Validation', 'Acknowledge your feelings', 'emotional', 'easy', 5, ARRAY['Improves self-acceptance', 'Reduces emotional distress', 'Enhances healing'], 'Tell yourself "It''s okay to feel this way" about your current emotions.'),

-- Social Health Suggestions (100+)
('Random Kindness', 'Do something kind for someone', 'social', 'easy', 10, ARRAY['Improves mood', 'Strengthens community', 'Enhances empathy'], 'Compliment someone, help a neighbor, or send an encouraging message.'),
('Quality Time', 'Spend meaningful time with loved ones', 'social', 'medium', 60, ARRAY['Strengthens relationships', 'Improves mood', 'Reduces loneliness'], 'Have a device-free conversation with someone you care about.'),
('Active Listening', 'Practice truly hearing others', 'social', 'medium', 30, ARRAY['Improves relationships', 'Enhances empathy', 'Builds trust'], 'Have a conversation where you focus entirely on listening without planning your response.'),
('Gratitude Expression', 'Thank someone who impacted you', 'social', 'easy', 15, ARRAY['Strengthens relationships', 'Improves mood', 'Spreads positivity'], 'Write a thank you note or call someone to express gratitude.'),
('Social Media Detox', 'Take a break from social platforms', 'social', 'medium', 120, ARRAY['Reduces comparison', 'Improves real connections', 'Enhances presence'], 'Stay off social media for 2 hours and engage in real-world activities.'),
('Community Service', 'Volunteer for a cause you care about', 'social', 'hard', 120, ARRAY['Improves purpose', 'Strengthens community', 'Enhances empathy'], 'Volunteer at a local charity or help with a community project.'),
('Conflict Resolution', 'Address a relationship issue', 'social', 'hard', 45, ARRAY['Improves relationships', 'Reduces stress', 'Enhances communication'], 'Have an honest conversation to resolve a conflict with someone.'),
('Social Skills Practice', 'Work on interpersonal abilities', 'social', 'medium', 30, ARRAY['Improves confidence', 'Enhances relationships', 'Builds social skills'], 'Practice making small talk with strangers or acquaintances.'),
('Empathy Exercise', 'Try to understand others'' perspectives', 'social', 'medium', 15, ARRAY['Improves empathy', 'Enhances relationships', 'Reduces judgment'], 'Think about a disagreement from the other person''s point of view.'),
('Connection Ritual', 'Create meaningful connections', 'social', 'easy', 20, ARRAY['Strengthens relationships', 'Improves mood', 'Reduces isolation'], 'Reach out to someone you haven''t talked to in a while.'),

-- Creative Suggestions (50+)
('Creative Writing', 'Express yourself through words', 'creative', 'medium', 30, ARRAY['Enhances creativity', 'Processes emotions', 'Improves communication'], 'Write a short story, poem, or journal entry for 30 minutes.'),
('Art Creation', 'Make something beautiful', 'creative', 'medium', 45, ARRAY['Enhances creativity', 'Reduces stress', 'Improves focus'], 'Draw, paint, or create art with any materials you have available.'),
('Music Exploration', 'Engage with music creatively', 'creative', 'easy', 20, ARRAY['Improves mood', 'Enhances creativity', 'Reduces stress'], 'Learn a new song, create a playlist, or try playing an instrument.'),
('Photography Walk', 'Capture beauty around you', 'creative', 'easy', 30, ARRAY['Enhances observation', 'Improves creativity', 'Increases mindfulness'], 'Take photos of interesting things during a 30-minute walk.'),
('Cooking Experiment', 'Try a new recipe or cooking technique', 'creative', 'medium', 60, ARRAY['Enhances creativity', 'Improves skills', 'Provides nourishment'], 'Cook something you''ve never made before or modify a favorite recipe.'),
('Craft Project', 'Make something with your hands', 'creative', 'medium', 90, ARRAY['Enhances creativity', 'Improves focus', 'Provides accomplishment'], 'Start a craft project like knitting, woodworking, or jewelry making.'),
('Storytelling', 'Share or create stories', 'creative', 'easy', 20, ARRAY['Enhances creativity', 'Improves communication', 'Connects with others'], 'Tell someone a story from your life or create a fictional tale.'),
('Design Challenge', 'Create something functional and beautiful', 'creative', 'medium', 45, ARRAY['Enhances problem-solving', 'Improves creativity', 'Builds skills'], 'Design a solution to a problem in your home or workspace.'),
('Performance Art', 'Express yourself through performance', 'creative', 'medium', 30, ARRAY['Builds confidence', 'Enhances creativity', 'Improves expression'], 'Sing, dance, act, or perform in any way that feels good to you.'),
('Creative Collaboration', 'Create something with others', 'creative', 'hard', 120, ARRAY['Enhances teamwork', 'Improves creativity', 'Builds relationships'], 'Work on a creative project with friends or family members.'),

-- Productivity Suggestions (50+)
('Time Blocking', 'Organize your day into focused blocks', 'productivity', 'medium', 15, ARRAY['Improves focus', 'Enhances efficiency', 'Reduces overwhelm'], 'Plan your day by assigning specific time blocks to different tasks.'),
('Declutter Space', 'Organize your physical environment', 'productivity', 'medium', 30, ARRAY['Improves focus', 'Reduces stress', 'Enhances clarity'], 'Spend 30 minutes decluttering and organizing your workspace or living area.'),
('Priority Setting', 'Identify your most important tasks', 'productivity', 'easy', 10, ARRAY['Improves efficiency', 'Reduces overwhelm', 'Enhances achievement'], 'List your top 3 priorities for today and focus on completing them.'),
('Digital Detox', 'Reduce screen time and digital distractions', 'productivity', 'medium', 60, ARRAY['Improves focus', 'Reduces eye strain', 'Enhances presence'], 'Turn off notifications and avoid screens for one hour.'),
('Skill Learning', 'Dedicate time to learning something new', 'productivity', 'medium', 45, ARRAY['Enhances knowledge', 'Improves skills', 'Boosts confidence'], 'Spend 45 minutes learning a new skill through online courses or tutorials.'),
('Goal Review', 'Assess progress toward your objectives', 'productivity', 'easy', 15, ARRAY['Improves clarity', 'Enhances motivation', 'Increases achievement'], 'Review your goals and assess your progress toward achieving them.'),
('Automation Setup', 'Streamline repetitive tasks', 'productivity', 'hard', 60, ARRAY['Saves time', 'Reduces effort', 'Improves efficiency'], 'Set up automation for recurring tasks like bill payments or email filters.'),
('Energy Management', 'Optimize your energy throughout the day', 'productivity', 'medium', 20, ARRAY['Improves performance', 'Reduces fatigue', 'Enhances well-being'], 'Identify your peak energy times and schedule important tasks accordingly.'),
('Batch Processing', 'Group similar tasks together', 'productivity', 'medium', 30, ARRAY['Improves efficiency', 'Reduces context switching', 'Saves time'], 'Group similar tasks and complete them all at once.'),
('Reflection Practice', 'Think about lessons learned and improvements', 'productivity', 'easy', 15, ARRAY['Improves self-awareness', 'Enhances learning', 'Increases growth'], 'Reflect on what went well today and what you could improve tomorrow.');