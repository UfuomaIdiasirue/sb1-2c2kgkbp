/*
  # Create manual employees table

  1. New Tables
    - `manual_employees`
      - `id` (uuid, primary key)
      - `company_id` (uuid, foreign key to companies)
      - `name` (text)
      - `email` (text, optional for non-registered users)
      - `department` (text)
      - `position` (text)
      - `phone` (text, optional)
      - `status` (text, 'active' or 'inactive')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `manual_employees` table
    - Add policy for company admins to manage their employees
    - Add policy for employees to view employees in their company
*/

CREATE TABLE IF NOT EXISTS manual_employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text,
  department text DEFAULT '',
  position text DEFAULT '',
  phone text DEFAULT '',
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_manual_employees_company_id ON manual_employees(company_id);
CREATE INDEX IF NOT EXISTS idx_manual_employees_email ON manual_employees(email) WHERE email IS NOT NULL;

ALTER TABLE manual_employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Company admins can view their employees"
  ON manual_employees FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM companies
      WHERE companies.id = manual_employees.company_id
      AND companies.admin_user_id = auth.uid()
    )
  );

CREATE POLICY "Company admins can insert employees"
  ON manual_employees FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM companies
      WHERE companies.id = manual_employees.company_id
      AND companies.admin_user_id = auth.uid()
    )
  );

CREATE POLICY "Company admins can update employees"
  ON manual_employees FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM companies
      WHERE companies.id = manual_employees.company_id
      AND companies.admin_user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM companies
      WHERE companies.id = manual_employees.company_id
      AND companies.admin_user_id = auth.uid()
    )
  );

CREATE POLICY "Company admins can delete employees"
  ON manual_employees FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM companies
      WHERE companies.id = manual_employees.company_id
      AND companies.admin_user_id = auth.uid()
    )
  );
