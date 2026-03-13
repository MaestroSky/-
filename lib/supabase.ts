import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  diya_id?: string;
  username?: string;
  latitude?: number;
  longitude?: number;
  created_at: string;
  updated_at: string;
};

export type Threat = {
  id: string;
  user_id: string;
  latitude: number;
  longitude: number;
  threat_type: 'fpv' | 'shaheed';
  detection_method: 'visual' | 'audio';
  created_at: string;
  expires_at: string;
  is_active: boolean;
  created_by_username?: string;
};
