/*
  # Remove Wellness Buddy System

  1. Drop all wellness buddy related tables
  2. Clean up database
*/

-- Drop all wellness buddy related tables
DROP TABLE IF EXISTS buddy_ai_chat CASCADE;
DROP TABLE IF EXISTS buddy_messages CASCADE;
DROP TABLE IF EXISTS buddy_activities CASCADE;
DROP TABLE IF EXISTS shared_wellness_goals CASCADE;
DROP TABLE IF EXISTS buddy_connections CASCADE;
DROP TABLE IF EXISTS buddy_matches CASCADE;
DROP TABLE IF EXISTS wellness_buddy_profiles CASCADE;