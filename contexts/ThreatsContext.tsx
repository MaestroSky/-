import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, type Threat } from '@/lib/supabase';
import { useAuth } from './AuthContext';

type ThreatsContextType = {
  threats: Threat[];
  loading: boolean;
  refreshThreats: () => Promise<void>;
  reportThreat: (
    latitude: number,
    longitude: number,
    threatType: 'fpv' | 'shaheed',
    detectionMethod: 'visual' | 'audio'
  ) => Promise<void>;
};

const ThreatsContext = createContext<ThreatsContextType | undefined>(undefined);

export function ThreatsProvider({ children }: { children: React.ReactNode }) {
  const [threats, setThreats] = useState<Threat[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      refreshThreats();

      const interval = setInterval(() => {
        refreshThreats();
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [user]);

  async function refreshThreats() {
    try {
      const { data, error } = await supabase
        .from('threats')
        .select('*')
        .eq('is_active', true)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;

      setThreats(data || []);
    } catch (error) {
      console.error('Error fetching threats:', error);
    } finally {
      setLoading(false);
    }
  }

  async function reportThreat(
    latitude: number,
    longitude: number,
    threatType: 'fpv' | 'shaheed',
    detectionMethod: 'visual' | 'audio'
  ) {
    if (!user) throw new Error('User not authenticated');

    try {
      const { error } = await supabase.from('threats').insert({
        user_id: user.id,
        latitude,
        longitude,
        threat_type: threatType,
        detection_method: detectionMethod,
        created_by_username: user.username || 'Anonymous',
      });

      if (error) throw error;

      await refreshThreats();
    } catch (error) {
      console.error('Error reporting threat:', error);
      throw error;
    }
  }

  return (
    <ThreatsContext.Provider
      value={{
        threats,
        loading,
        refreshThreats,
        reportThreat,
      }}
    >
      {children}
    </ThreatsContext.Provider>
  );
}

export function useThreats() {
  const context = useContext(ThreatsContext);
  if (context === undefined) {
    throw new Error('useThreats must be used within ThreatsProvider');
  }
  return context;
}
