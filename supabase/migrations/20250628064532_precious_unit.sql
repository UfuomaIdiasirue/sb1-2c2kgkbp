/*
  # Drop Workplace Wellness Tables

  1. Drop Tables
    - `workplace_activities` - Records of workplace wellness activities
    - `work_breaks` - Scheduled work breaks
    - `workplace_goals` - Work-related wellness goals

  2. Clean up
    - Remove indexes
    - Remove policies
*/

-- Drop tables
DROP TABLE IF EXISTS workplace_goals CASCADE;
DROP TABLE IF EXISTS work_breaks CASCADE;
DROP TABLE IF EXISTS workplace_activities CASCADE;

-- Drop indexes
DROP INDEX IF EXISTS idx_workplace_goals_user_id;
DROP INDEX IF EXISTS idx_work_breaks_user_id;
DROP INDEX IF EXISTS idx_workplace_activities_user_id;