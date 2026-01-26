import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import type { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Equipment = Database['public']['Tables']['equipment']['Row'];
type UserEquipment = Database['public']['Tables']['user_equipment']['Row'];
type UserGoal = Database['public']['Tables']['user_goals']['Row'];
type Gender = Database['public']['Enums']['gender'];
type FitnessGoal = Database['public']['Enums']['fitness_goal'];

interface ProfileData {
  profile: Profile | null;
  equipment: Equipment[];
  userEquipment: string[];
  userGoals: FitnessGoal[];
  loading: boolean;
}

export function useProfile() {
  const { user } = useAuth();
  const [data, setData] = useState<ProfileData>({
    profile: null,
    equipment: [],
    userEquipment: [],
    userGoals: [],
    loading: true,
  });

  useEffect(() => {
    if (!user) {
      setData(prev => ({ ...prev, loading: false }));
      return;
    }

    fetchProfileData();
  }, [user]);

  const fetchProfileData = async () => {
    if (!user) return;

    try {
      // Fetch all data in parallel
      const [profileRes, equipmentRes, userEquipmentRes, goalsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('equipment').select('*').order('category', { ascending: true }),
        supabase.from('user_equipment').select('equipment_id').eq('user_id', user.id),
        supabase.from('user_goals').select('goal').eq('user_id', user.id),
      ]);

      setData({
        profile: profileRes.data,
        equipment: equipmentRes.data || [],
        userEquipment: (userEquipmentRes.data || []).map((e: { equipment_id: string }) => e.equipment_id),
        userGoals: (goalsRes.data || []).map((g: { goal: FitnessGoal }) => g.goal),
        loading: false,
      });
    } catch (error) {
      console.error('Error fetching profile data:', error);
      setData(prev => ({ ...prev, loading: false }));
    }
  };

  const createProfile = async (profileData: {
    gender: Gender;
    medicalConditions: string;
  }) => {
    if (!user) return { error: new Error('No user') };

    const { error } = await supabase.from('profiles').insert({
      user_id: user.id,
      gender: profileData.gender,
      medical_conditions: profileData.medicalConditions,
      onboarding_completed: false,
    });

    if (!error) {
      await fetchProfileData();
    }

    return { error };
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return { error: new Error('No user') };

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('user_id', user.id);

    if (!error) {
      await fetchProfileData();
    }

    return { error };
  };

  const saveEquipment = async (equipmentIds: string[]) => {
    if (!user) return { error: new Error('No user') };

    // Delete existing equipment
    await supabase.from('user_equipment').delete().eq('user_id', user.id);

    // Insert new equipment
    if (equipmentIds.length > 0) {
      const { error } = await supabase.from('user_equipment').insert(
        equipmentIds.map(id => ({
          user_id: user.id,
          equipment_id: id,
        }))
      );
      if (error) return { error };
    }

    await fetchProfileData();
    return { error: null };
  };

  const saveGoals = async (goals: FitnessGoal[]) => {
    if (!user) return { error: new Error('No user') };

    // Delete existing goals
    await supabase.from('user_goals').delete().eq('user_id', user.id);

    // Insert new goals
    if (goals.length > 0) {
      const { error } = await supabase.from('user_goals').insert(
        goals.map(goal => ({
          user_id: user.id,
          goal,
        }))
      );
      if (error) return { error };
    }

    await fetchProfileData();
    return { error: null };
  };

  const completeOnboarding = async () => {
    return updateProfile({ onboarding_completed: true });
  };

  return {
    ...data,
    createProfile,
    updateProfile,
    saveEquipment,
    saveGoals,
    completeOnboarding,
    refetch: fetchProfileData,
  };
}
