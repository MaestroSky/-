/*
  # Threat Tracking Application Schema

  1. New Tables
    - `profiles` - User profiles with location and metadata
      - `id` (uuid, primary key, links to auth.users)
      - `diya_id` (text, unique, from Diya authentication)
      - `username` (text)
      - `latitude` (numeric, user's last known location)
      - `longitude` (numeric, user's last known location)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `threats` - Reported drone/shaheed threats
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `latitude` (numeric, threat location)
      - `longitude` (numeric, threat location)
      - `threat_type` (text, 'fpv' or 'shaheed')
      - `detection_method` (text, 'visual' or 'audio')
      - `created_at` (timestamp)
      - `expires_at` (timestamp, 15 minutes after creation)
      - `is_active` (boolean, indicates if threat is still valid)

  2. Security
    - Enable RLS on all tables
    - Users can read their own profile and nearby threats
    - Users can create threats from their location
    - Threats are readable by all authenticated users (for safety)
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  diya_id text UNIQUE,
  username text,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE TABLE IF NOT EXISTS threats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  latitude numeric(10, 7) NOT NULL,
  longitude numeric(10, 7) NOT NULL,
  threat_type text NOT NULL CHECK (threat_type IN ('fpv', 'shaheed')),
  detection_method text NOT NULL CHECK (detection_method IN ('visual', 'audio')),
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT now() + interval '15 minutes',
  is_active boolean DEFAULT true,
  created_by_username text
);

CREATE INDEX idx_threats_active ON threats(is_active, expires_at);
CREATE INDEX idx_threats_location ON threats(latitude, longitude);
CREATE INDEX idx_threats_user ON threats(user_id);

ALTER TABLE threats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read active threats"
  ON threats FOR SELECT
  TO authenticated
  USING (is_active = true AND expires_at > now());

CREATE POLICY "Users can create threats"
  ON threats FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own threats"
  ON threats FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
