/*
  # Fix Employee Search and Email Invitations

  1. New Functions
    - `search_registered_users()` - Searches auth.users table for registered users
    - Can search by email or name
    - Excludes users already added as employees
    - Only company admins can search

  2. New Tables
    - `employee_invitations` - Stores email invitations for non-registered users
      - `id` (uuid, primary key)
      - `company_id` (uuid, foreign key to companies)
      - `email` (text, unique per company)
      - `department` (text)
      - `position` (text)
      - `invited_by` (uuid, foreign key to auth.users)
      - `status` (text: pending, accepted, expired)
      - `created_at` (timestamptz)
      - `expires_at` (timestamptz)

  3. Security
    - RLS enabled on employee_invitations
    - Only company admins can create and view invitations
    - Search function validates admin access
*/

-- Create employee_invitations table
CREATE TABLE IF NOT EXISTS employee_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  email text NOT NULL,
  department text DEFAULT '',
  position text DEFAULT '',
  invited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  UNIQUE(company_id, email)
);

-- Enable RLS
ALTER TABLE employee_invitations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for employee_invitations
CREATE POLICY "Company admins can view invitations"
  ON employee_invitations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM companies
      WHERE companies.id = employee_invitations.company_id
      AND companies.admin_user_id = auth.uid()
    )
  );

CREATE POLICY "Company admins can create invitations"
  ON employee_invitations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM companies
      WHERE companies.id = employee_invitations.company_id
      AND companies.admin_user_id = auth.uid()
    )
  );

CREATE POLICY "Company admins can update invitations"
  ON employee_invitations FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM companies
      WHERE companies.id = employee_invitations.company_id
      AND companies.admin_user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM companies
      WHERE companies.id = employee_invitations.company_id
      AND companies.admin_user_id = auth.uid()
    )
  );

-- Create search function for registered users
CREATE OR REPLACE FUNCTION search_registered_users(
  search_email text DEFAULT NULL,
  search_name text DEFAULT NULL,
  company_id_param uuid DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  email text,
  name text,
  created_at timestamptz
)
SECURITY DEFINER
SET search_path = public, auth
LANGUAGE plpgsql
AS $$
DECLARE
  current_user_id uuid;
BEGIN
  -- Get current user ID
  current_user_id := auth.uid();
  
  -- Check if user is company admin
  IF NOT EXISTS (
    SELECT 1 FROM companies 
    WHERE admin_user_id = current_user_id 
    AND id = company_id_param
  ) THEN
    RAISE EXCEPTION 'Access denied: Only company admins can search users';
  END IF;

  -- Search auth.users table
  RETURN QUERY
  SELECT 
    au.id,
    au.email,
    COALESCE(
      au.raw_user_meta_data->>'name',
      au.raw_user_meta_data->>'full_name',
      split_part(au.email, '@', 1)
    ) as name,
    au.created_at
  FROM auth.users au
  WHERE 
    au.email_confirmed_at IS NOT NULL
    AND (
      (search_email IS NOT NULL AND au.email ILIKE '%' || search_email || '%')
      OR 
      (search_name IS NOT NULL AND (
        au.raw_user_meta_data->>'name' ILIKE '%' || search_name || '%'
        OR au.raw_user_meta_data->>'full_name' ILIKE '%' || search_name || '%'
      ))
    )
    AND au.id NOT IN (
      SELECT user_id 
      FROM company_employees 
      WHERE company_id = company_id_param
    )
  ORDER BY au.created_at DESC
  LIMIT 20;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION search_registered_users TO authenticated;

-- Create index for faster searches
CREATE INDEX IF NOT EXISTS idx_employee_invitations_company_email 
  ON employee_invitations(company_id, email);

CREATE INDEX IF NOT EXISTS idx_employee_invitations_status 
  ON employee_invitations(status, expires_at);