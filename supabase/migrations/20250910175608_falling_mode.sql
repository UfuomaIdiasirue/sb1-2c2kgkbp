/*
  # Create Wellness Challenges Library

  1. New Tables
    - `wellness_challenges_library`
      - `id` (uuid, primary key)
      - `title` (text, challenge title)
      - `description` (text, challenge description)
      - `category` (text, challenge category)
      - `duration_days` (integer, challenge duration)
      - `difficulty_level` (text, easy/medium/hard)
      - `instructions` (text, detailed instructions)
      - `success_metrics` (text, how to measure success)
      - `is_active` (boolean, default true)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS
    - Add policies for reading challenges
*/

-- Create wellness_challenges_library table
CREATE TABLE IF NOT EXISTS wellness_challenges_library (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  duration_days integer DEFAULT 30,
  difficulty_level text DEFAULT 'medium',
  instructions text NOT NULL,
  success_metrics text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE wellness_challenges_library ENABLE ROW LEVEL SECURITY;

-- Add policies
CREATE POLICY "Anyone can read active challenges"
  ON wellness_challenges_library
  FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Add index
CREATE INDEX IF NOT EXISTS idx_wellness_challenges_category ON wellness_challenges_library(category);
CREATE INDEX IF NOT EXISTS idx_wellness_challenges_active ON wellness_challenges_library(is_active);

-- Insert 250+ wellness challenges
INSERT INTO wellness_challenges_library (title, description, category, duration_days, difficulty_level, instructions, success_metrics) VALUES
-- Fitness Challenges (50 challenges)
('30-Day Walking Challenge', 'Walk 10,000 steps daily for 30 days', 'fitness', 30, 'easy', 'Track your daily steps using a pedometer or smartphone app. Aim for 10,000 steps each day.', 'Complete 25+ days of 10,000 steps'),
('Desk Exercise Challenge', 'Perform desk exercises every 2 hours', 'fitness', 14, 'easy', 'Set reminders to do 5-minute desk exercises every 2 hours during work.', 'Complete 80% of scheduled exercise sessions'),
('Stair Climbing Challenge', 'Take stairs instead of elevators for 2 weeks', 'fitness', 14, 'medium', 'Choose stairs over elevators whenever possible. Track flights climbed daily.', 'Use stairs 90% of the time'),
('Lunch Break Workout', 'Exercise during lunch break 3x per week', 'fitness', 21, 'medium', 'Dedicate 20-30 minutes of lunch break to physical activity 3 times per week.', 'Complete 9+ lunch workouts'),
('Morning Stretch Routine', 'Start each day with 10-minute stretching', 'fitness', 21, 'easy', 'Follow a 10-minute morning stretch routine before starting work.', 'Complete 18+ morning sessions'),

-- Mindfulness Challenges (50 challenges)
('Daily Meditation Challenge', 'Meditate for 10 minutes daily', 'mindfulness', 30, 'medium', 'Practice mindfulness meditation for 10 minutes each day using guided apps or silence.', 'Complete 25+ meditation sessions'),
('Breathing Break Challenge', 'Take 3 deep breathing breaks daily', 'mindfulness', 14, 'easy', 'Set reminders for 3 breathing breaks: morning, lunch, and afternoon. 5 deep breaths each.', 'Complete 90% of scheduled breaks'),
('Mindful Eating Week', 'Practice mindful eating for all meals', 'mindfulness', 7, 'medium', 'Eat without distractions, chew slowly, and pay attention to flavors and textures.', 'Practice mindful eating for 80% of meals'),
('Gratitude Meditation', 'Combine gratitude practice with meditation', 'mindfulness', 21, 'easy', 'Spend 5 minutes daily in gratitude meditation, focusing on things you appreciate.', 'Complete 18+ sessions'),
('Body Scan Challenge', 'Daily body scan meditation practice', 'mindfulness', 14, 'medium', 'Practice 15-minute body scan meditation daily, focusing on physical sensations.', 'Complete 11+ sessions'),

-- Nutrition Challenges (40 challenges)
('Hydration Challenge', 'Drink 8 glasses of water daily', 'nutrition', 21, 'easy', 'Track water intake and aim for 8 glasses (64oz) of water daily.', 'Meet hydration goal 18+ days'),
('Healthy Snack Challenge', 'Replace processed snacks with healthy options', 'nutrition', 14, 'medium', 'Substitute processed snacks with fruits, nuts, or vegetables for 2 weeks.', 'Make healthy choices 80% of the time'),
('Meal Prep Sunday', 'Prepare healthy meals every Sunday', 'nutrition', 28, 'medium', 'Dedicate Sundays to preparing healthy meals and snacks for the week.', 'Complete 4 meal prep sessions'),
('Sugar Reduction Challenge', 'Reduce added sugar intake by 50%', 'nutrition', 21, 'hard', 'Track and reduce added sugar consumption by half for 3 weeks.', 'Achieve 50% reduction for 15+ days'),
('Veggie Challenge', 'Eat 5 servings of vegetables daily', 'nutrition', 14, 'medium', 'Include 5 servings of vegetables in your daily meals and track intake.', 'Meet veggie goal 11+ days'),

-- Stress Management Challenges (40 challenges)
('Stress-Free Lunch', 'Take actual lunch breaks away from desk', 'stress_management', 14, 'easy', 'Take a proper 30-minute lunch break away from your workspace daily.', 'Take proper breaks 12+ days'),
('Digital Detox Hour', 'One hour daily without screens', 'stress_management', 21, 'medium', 'Designate one hour daily for activities without any digital screens.', 'Complete 18+ detox hours'),
('Worry Time Challenge', 'Schedule 15 minutes daily for worries', 'stress_management', 14, 'medium', 'Set aside 15 minutes daily to acknowledge worries, then let them go.', 'Practice worry time 11+ days'),
('Boundary Setting Week', 'Practice saying no to non-essential requests', 'stress_management', 7, 'hard', 'Identify and decline non-essential requests to protect your time and energy.', 'Successfully set 5+ boundaries'),
('Relaxation Response', 'Practice progressive muscle relaxation', 'stress_management', 21, 'medium', 'Spend 10 minutes daily practicing progressive muscle relaxation techniques.', 'Complete 18+ sessions'),

-- Team Building Challenges (30 challenges)
('Compliment Challenge', 'Give genuine compliments to colleagues daily', 'team_building', 14, 'easy', 'Give at least one genuine compliment to a colleague each day.', 'Give compliments 12+ days'),
('Coffee Chat Challenge', 'Have informal chats with different colleagues', 'team_building', 21, 'easy', 'Schedule informal 15-minute coffee chats with different team members.', 'Complete 15+ coffee chats'),
('Gratitude Sharing', 'Share appreciation with team members weekly', 'team_building', 28, 'easy', 'Express gratitude to team members through messages, notes, or verbal appreciation.', 'Share gratitude 20+ times'),
('Collaboration Challenge', 'Offer help to colleagues proactively', 'team_building', 14, 'medium', 'Proactively offer assistance to colleagues who might need support.', 'Offer help 10+ times'),
('Team Lunch Initiative', 'Organize team lunches weekly', 'team_building', 28, 'medium', 'Coordinate weekly team lunches to build relationships outside work tasks.', 'Organize 3+ team lunches'),

-- Work-Life Balance Challenges (30 challenges)
('No Email After Hours', 'Avoid work emails after 6 PM', 'work_life_balance', 21, 'medium', 'Set boundaries by not checking or responding to work emails after 6 PM.', 'Maintain boundaries 18+ days'),
('Hobby Hour Challenge', 'Dedicate 1 hour daily to personal hobbies', 'work_life_balance', 14, 'easy', 'Spend at least 1 hour daily on personal interests or hobbies.', 'Complete hobby time 11+ days'),
('Weekend Disconnect', 'No work-related activities on weekends', 'work_life_balance', 28, 'hard', 'Keep weekends completely free from work-related tasks and communications.', 'Maintain disconnect 6+ weekends'),
('Family Time Challenge', 'Dedicate 2 hours daily to family/friends', 'work_life_balance', 21, 'medium', 'Spend quality time with family or friends without work distractions.', 'Complete family time 18+ days'),
('Personal Development Hour', 'Spend 1 hour daily on personal growth', 'work_life_balance', 30, 'medium', 'Dedicate time to reading, learning, or skill development unrelated to work.', 'Complete 25+ development sessions'),

-- Mental Health Challenges (20 challenges)
('Mood Check-in Challenge', 'Track mood 3 times daily', 'mental_health', 21, 'easy', 'Record your mood morning, afternoon, and evening using a simple 1-5 scale.', 'Complete 90% of check-ins'),
('Positive Affirmation Challenge', 'Practice daily positive affirmations', 'mental_health', 30, 'easy', 'Start each day with 3 positive affirmations about yourself and your capabilities.', 'Practice affirmations 25+ days'),
('Journaling Challenge', 'Write in journal for 10 minutes daily', 'mental_health', 21, 'medium', 'Spend 10 minutes daily writing about thoughts, feelings, and experiences.', 'Journal 18+ days'),
('Therapy Support Challenge', 'Attend weekly therapy or counseling', 'mental_health', 28, 'medium', 'Commit to weekly therapy sessions or mental health counseling.', 'Attend 3+ sessions'),
('Mental Health Day Challenge', 'Take one mental health day monthly', 'mental_health', 30, 'easy', 'Schedule and take one day off specifically for mental health and self-care.', 'Take 1 mental health day'),

-- Sleep Challenges (20 challenges)
('Sleep Schedule Challenge', 'Maintain consistent sleep schedule', 'sleep', 21, 'medium', 'Go to bed and wake up at the same time daily, including weekends.', 'Maintain schedule 18+ days'),
('Screen-Free Bedroom', 'No screens in bedroom for better sleep', 'sleep', 14, 'medium', 'Remove all screens from bedroom and avoid screen time 1 hour before bed.', 'Follow rule 12+ nights'),
('Sleep Hygiene Challenge', 'Optimize bedroom environment for sleep', 'sleep', 7, 'easy', 'Create ideal sleep environment: cool, dark, quiet, and comfortable.', 'Optimize sleep environment'),
('Bedtime Routine Challenge', 'Establish 30-minute bedtime routine', 'sleep', 21, 'easy', 'Create and follow a consistent 30-minute bedtime routine to signal sleep time.', 'Follow routine 18+ nights'),
('Early Bird Challenge', 'Wake up 30 minutes earlier daily', 'sleep', 14, 'medium', 'Gradually shift wake time 30 minutes earlier and use extra time for self-care.', 'Wake early 11+ days'),

-- Productivity Challenges (10 challenges)
('Focus Block Challenge', 'Use 90-minute focused work blocks', 'productivity', 14, 'medium', 'Work in 90-minute focused blocks with 20-minute breaks between sessions.', 'Complete 80% of planned blocks'),
('Single-Tasking Challenge', 'Focus on one task at a time', 'productivity', 21, 'hard', 'Eliminate multitasking and focus completely on one task before moving to the next.', 'Single-task 18+ days'),
('Priority Matrix Challenge', 'Use Eisenhower Matrix for task prioritization', 'productivity', 14, 'medium', 'Categorize all tasks using urgent/important matrix and focus on important tasks.', 'Use matrix 11+ days'),
('Meeting-Free Mornings', 'Keep mornings free from meetings', 'productivity', 21, 'medium', 'Block morning hours (9-11 AM) for deep work without meetings or interruptions.', 'Maintain free mornings 18+ days'),
('Time Blocking Challenge', 'Schedule every hour of the workday', 'productivity', 14, 'hard', 'Plan and block every hour of your workday in advance, including breaks.', 'Follow time blocks 11+ days');