/*
  # Drop All Buddy-Related Tables

  1. Purpose
    - Remove all tables related to the Wellness Buddy feature
    - Clean up database schema
    - Ensure no orphaned data remains

  2. Tables Dropped
    - buddy_ai_chat
    - buddy_messages
    - buddy_activities
    - buddy_shared_goals
    - buddy_connections
    - buddy_matches
    - wellness_buddy_profiles
*/

-- Drop all buddy-related tables in the correct order to respect foreign key constraints
DROP TABLE IF EXISTS buddy_ai_chat CASCADE;
DROP TABLE IF EXISTS buddy_messages CASCADE;
DROP TABLE IF EXISTS buddy_activities CASCADE;
DROP TABLE IF EXISTS shared_wellness_goals CASCADE;
DROP TABLE IF EXISTS buddy_connections CASCADE;
DROP TABLE IF EXISTS buddy_matches CASCADE;
DROP TABLE IF EXISTS wellness_buddy_profiles CASCADE;

-- Drop any indexes that might have been created for these tables
DROP INDEX IF EXISTS idx_wellness_buddy_profiles_user_id;
DROP INDEX IF EXISTS idx_wellness_buddy_profiles_active;
DROP INDEX IF EXISTS idx_buddy_matches_user_id;
DROP INDEX IF EXISTS idx_buddy_matches_matched_user_id;
DROP INDEX IF EXISTS idx_buddy_matches_status;
DROP INDEX IF EXISTS idx_buddy_connections_users;
DROP INDEX IF EXISTS idx_buddy_messages_connection;
DROP INDEX IF EXISTS idx_shared_wellness_goals_connection;
DROP INDEX IF EXISTS idx_buddy_activities_connection;
DROP INDEX IF EXISTS idx_buddy_ai_chat_user;