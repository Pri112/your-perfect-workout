import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import type { Database } from '@/integrations/supabase/types';

type Workout = Database['public']['Tables']['workouts']['Row'];
type DailyStatus = Database['public']['Enums']['daily_status'];

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
  instructions: string;
  completed?: boolean;
}

export interface WorkoutRoutine {
  exercises: Exercise[];
}

export function useWorkouts() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [todayWorkout, setTodayWorkout] = useState<Workout | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    fetchWorkouts();
  }, [user]);

  const fetchWorkouts = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('workouts')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (error) throw error;

      setWorkouts(data || []);

      // Check for today's workout
      const today = new Date().toISOString().split('T')[0];
      const todayW = data?.find(w => w.date === today);
      setTodayWorkout(todayW || null);
    } catch (error) {
      console.error('Error fetching workouts:', error);
    } finally {
      setLoading(false);
    }
  };

  const createWorkout = async (workoutData: {
    dailyStatus: DailyStatus;
    availableTime: number;
    didWarmup: boolean;
    warmupRoutine: WorkoutRoutine | null;
    mainWorkout: WorkoutRoutine;
    cooldownRoutine: WorkoutRoutine | null;
  }) => {
    if (!user) return { error: new Error('No user'), data: null };

    const { data, error } = await supabase
      .from('workouts')
      .insert({
        user_id: user.id,
        daily_status: workoutData.dailyStatus,
        available_time: workoutData.availableTime,
        did_warmup: workoutData.didWarmup,
        warmup_routine: workoutData.warmupRoutine as unknown as Database['public']['Tables']['workouts']['Insert']['warmup_routine'],
        main_workout: workoutData.mainWorkout as unknown as Database['public']['Tables']['workouts']['Insert']['main_workout'],
        cooldown_routine: workoutData.cooldownRoutine as unknown as Database['public']['Tables']['workouts']['Insert']['cooldown_routine'],
      })
      .select()
      .single();

    if (!error) {
      await fetchWorkouts();
    }

    return { error, data };
  };

  const updateWorkout = async (id: string, updates: Partial<Workout>) => {
    if (!user) return { error: new Error('No user') };

    const { error } = await supabase
      .from('workouts')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id);

    if (!error) {
      await fetchWorkouts();
    }

    return { error };
  };

  const completeWorkout = async (id: string, durationMinutes: number, notes?: string) => {
    return updateWorkout(id, {
      completed: true,
      duration_minutes: durationMinutes,
      notes,
    });
  };

  // Stats calculations
  const getStreak = () => {
    if (workouts.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < workouts.length; i++) {
      const workoutDate = new Date(workouts[i].date);
      workoutDate.setHours(0, 0, 0, 0);

      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);

      if (workoutDate.getTime() === expectedDate.getTime() && workouts[i].completed) {
        streak++;
      } else if (i === 0 && workoutDate.getTime() !== expectedDate.getTime()) {
        // If there's no workout today, check yesterday
        expectedDate.setDate(today.getDate() - 1);
        if (workoutDate.getTime() === expectedDate.getTime() && workouts[i].completed) {
          streak = 1;
          continue;
        }
        break;
      } else {
        break;
      }
    }

    return streak;
  };

  const getWeeklyStats = () => {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);

    const weekWorkouts = workouts.filter(w => {
      const workoutDate = new Date(w.date);
      return workoutDate >= weekAgo && w.completed;
    });

    const totalMinutes = weekWorkouts.reduce((acc, w) => acc + (w.duration_minutes || 0), 0);

    return {
      workoutsCompleted: weekWorkouts.length,
      totalMinutes,
    };
  };

  return {
    workouts,
    todayWorkout,
    loading,
    createWorkout,
    updateWorkout,
    completeWorkout,
    getStreak,
    getWeeklyStats,
    refetch: fetchWorkouts,
  };
}
