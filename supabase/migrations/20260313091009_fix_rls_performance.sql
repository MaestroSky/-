/*
  # Fix RLS Performance Issues

  1. Security Improvements
    - Replace auth.uid() calls with (select auth.uid()) for better query performance
    - This prevents re-evaluation of auth functions for each row
    - Improves scalability and reduces database load

  2. Changes
    - Update all RLS policies on profiles table
    - Update all RLS policies on threats table
    - Remove unused indexes on threats table
*/

DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (id = (select auth.uid()));

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = (select auth.uid()))
  WITH CHECK (id = (select auth.uid()));

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = (select auth.uid()));

DROP POLICY IF EXISTS "Authenticated users can read active threats" ON threats;
DROP POLICY IF EXISTS "Users can create threats" ON threats;
DROP POLICY IF EXISTS "Users can update own threats" ON threats;

CREATE POLICY "Authenticated users can read active threats"
  ON threats FOR SELECT
  TO authenticated
  USING (is_active = true AND expires_at > now());

CREATE POLICY "Users can create threats"
  ON threats FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own threats"
  ON threats FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

DROP INDEX IF EXISTS idx_threats_location;
DROP INDEX IF EXISTS idx_threats_user;
