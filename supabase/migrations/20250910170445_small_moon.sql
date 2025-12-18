/*
  # Remove SootheScript and Mindfulness Tables

  1. Tables to Remove
    - `soothe_scripts` - User-generated soothing stories
    - `emotion_analytics` - Emotion tracking and analytics
    - `story_templates` - Templates for story generation
    - `mindfulness_sessions` - Mindfulness session tracking

  2. Security
    - Drop all RLS policies for these tables
    - Remove any foreign key constraints

  3. Cleanup
    - Remove all data and table structures
    - Clean up any dependent objects
*/

-- Drop tables in correct order (considering foreign key dependencies)
DROP TABLE IF EXISTS soothe_scripts CASCADE;
DROP TABLE IF EXISTS emotion_analytics CASCADE;
DROP TABLE IF EXISTS story_templates CASCADE;
DROP TABLE IF EXISTS mindfulness_sessions CASCADE;

-- Note: CASCADE will automatically drop any dependent objects like policies, triggers, etc.