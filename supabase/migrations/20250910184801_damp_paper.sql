/*
  # Create RPC Functions for User Search

  1. Functions
    - `get_user_by_email` - Search for users by email
    - `search_users_by_name` - Search for users by name
  
  2. Security
    - Functions are accessible to authenticated users only
    - Returns limited user information for privacy
*/

-- Function to search users by email (for employee management)
CREATE OR REPLACE FUNCTION get_user_by_email(email_input text)
RETURNS TABLE(
  id uuid,
  name text,
  email text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.name,
    email_input as email,
    p.created_at
  FROM profiles p
  WHERE p.id IN (
    SELECT au.id 
    FROM auth.users au 
    WHERE au.email = email_input
  );
END;
$$;

-- Function to search users by name
CREATE OR REPLACE FUNCTION search_users_by_name(name_input text)
RETURNS TABLE(
  id uuid,
  name text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.name,
    p.created_at
  FROM profiles p
  WHERE p.name ILIKE '%' || name_input || '%'
  LIMIT 20;
END;
$$;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION get_user_by_email(text) TO authenticated;
GRANT EXECUTE ON FUNCTION search_users_by_name(text) TO authenticated;