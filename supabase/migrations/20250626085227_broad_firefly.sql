/*
  # Create therapist bookings table

  1. New Tables
    - `therapist_bookings`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users, nullable for non-authenticated users)
      - `full_name` (text, required)
      - `email` (text, required)
      - `country` (text, required)
      - `session_type` (text, required - individual, couple, family)
      - `preferred_duration` (integer, required - session duration in minutes)
      - `preferred_time` (text, optional - preferred time of day)
      - `concerns` (text, required - what they want to work on)
      - `previous_therapy` (text, optional - previous therapy experience)
      - `emergency_contact` (text, required - emergency contact info)
      - `additional_notes` (text, optional)
      - `status` (text, default 'pending')
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on therapist_bookings table
    - Add policies for users to manage their own bookings
    - Allow anonymous users to submit bookings
*/

-- Create therapist_bookings table
CREATE TABLE IF NOT EXISTS therapist_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  email text NOT NULL,
  country text NOT NULL,
  session_type text NOT NULL CHECK (session_type IN ('individual', 'couple', 'family')),
  preferred_duration integer NOT NULL,
  preferred_time text,
  concerns text NOT NULL,
  previous_therapy text DEFAULT '',
  emergency_contact text NOT NULL,
  additional_notes text DEFAULT '',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'scheduled', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE therapist_bookings ENABLE ROW LEVEL SECURITY;

-- Create policies for therapist_bookings
CREATE POLICY "Users can read own bookings"
  ON therapist_bookings
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own bookings"
  ON therapist_bookings
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anonymous users can submit bookings"
  ON therapist_bookings
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Users can update own bookings"
  ON therapist_bookings
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);