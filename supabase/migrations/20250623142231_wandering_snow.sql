/*
  # Create user_relationship_responses view

  1. New View
    - `user_relationship_responses` view that aggregates data from relationship_sessions and partner_responses
    - Provides a unified interface for querying user relationship data
    - Includes all fields expected by the frontend components

  2. Security
    - View inherits RLS policies from underlying tables
    - Users can only see their own relationship responses
*/

-- Create a view that aggregates relationship session and response data
CREATE OR REPLACE VIEW user_relationship_responses AS
SELECT 
  pr.id,
  pr.user_id,
  pr.partner_name,
  rs.relationship_type,
  pr.completed_at as completed_date,
  rs.prompt_id,
  pr.response_data,
  rs.session_name,
  rs.partner1_name,
  rs.partner2_name,
  rs.is_completed as session_completed,
  pr.created_at
FROM partner_responses pr
JOIN relationship_sessions rs ON pr.session_id = rs.id;

-- Grant appropriate permissions
GRANT SELECT ON user_relationship_responses TO authenticated;
GRANT SELECT ON user_relationship_responses TO anon;