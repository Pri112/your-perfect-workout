import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Loader2,
  Clock,
  Flame,
  Zap,
  Moon,
  Heart,
  Brain,
  Sparkles,
  Play,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useWorkouts, type Exercise, type WorkoutRoutine } from '@/hooks/useWorkouts';
import { Layout } from '@/components/layout/Layout';
import { GradientButton } from '@/components/ui/GradientButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type DailyStatus = Database['public']['Enums']['daily_status'];

const statusOptions: { value: DailyStatus; label: string; icon: any; description: string }[] = [
  { value: 'feeling_great', label: 'Feeling Great', icon: Zap, description: 'Full energy, ready to push!' },
  { value: 'slightly_tired', label: 'Slightly Tired', icon: Moon, description: 'A bit low, but can work out' },
  { value: 'sore', label: 'Sore', icon: Flame, description: 'Muscles are sore from before' },
  { value: 'exhausted', label: 'Exhausted', icon: Moon, description: 'Very low energy today' },
  { value: 'pms', label: 'PMS/Menstrual', icon: Heart, description: 'Hormonal considerations' },
  { value: 'recovering_illness', label: 'Recovering', icon: Heart, description: 'Coming back from illness' },
  { value: 'stressed', label: 'Stressed', icon: Brain, description: 'High stress levels' },
];

const timePresets = [15, 30, 45, 60];

export default function WorkoutGenerator() {
  const { user, loading: authLoading } = useAuth();
  const { profile, equipment, userEquipment, userGoals, loading: profileLoading } = useProfile();
  const { todayWorkout, createWorkout } = useWorkouts();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [step, setStep] = useState<'checkin' | 'generating' | 'ready'>('checkin');
  const [didWarmup, setDidWarmup] = useState(false);
  const [availableTime, setAvailableTime] = useState(30);
  const [dailyStatus, setDailyStatus] = useState<DailyStatus>('feeling_great');
  const [generatedWorkout, setGeneratedWorkout] = useState<{
    warmup: WorkoutRoutine | null;
    main: WorkoutRoutine;
    cooldown: WorkoutRoutine | null;
  } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!profileLoading && profile && !profile.onboarding_completed) {
      navigate('/onboarding');
    }
  }, [profile, profileLoading, navigate]);

  // If there's already a workout today, show it
  useEffect(() => {
    if (todayWorkout && !todayWorkout.completed) {
      navigate(`/workout/${todayWorkout.id}`);
    }
  }, [todayWorkout, navigate]);

  const getUserEquipmentNames = () => {
    return equipment
      .filter(e => userEquipment.includes(e.id))
      .map(e => e.name);
  };

  const handleGenerateWorkout = async () => {
    setStep('generating');

    try {
      const equipmentNames = getUserEquipmentNames();
      const goals = userGoals.join(', ').replace(/_/g, ' ');
      const gender = profile?.gender?.replace(/_/g, ' ') || 'not specified';
      const medicalConditions = profile?.medical_conditions || 'none';

      const { data, error } = await supabase.functions.invoke('generate-workout', {
        body: {
          equipment: equipmentNames,
          goals,
          gender,
          medicalConditions,
          dailyStatus: dailyStatus.replace(/_/g, ' '),
          availableTime,
          didWarmup,
        },
      });

      if (error) throw error;

      const workout = data as {
        warmup: WorkoutRoutine | null;
        main: WorkoutRoutine;
        cooldown: WorkoutRoutine | null;
      };

      setGeneratedWorkout(workout);

      // Save to database
      const { data: savedWorkout, error: saveError } = await createWorkout({
        dailyStatus,
        availableTime,
        didWarmup,
        warmupRoutine: workout.warmup,
        mainWorkout: workout.main,
        cooldownRoutine: workout.cooldown,
      });

      if (saveError) throw saveError;

      setStep('ready');

      toast({
        title: 'Workout Generated! 🎉',
        description: 'Your personalized workout is ready.',
      });

      // Navigate to workout view
      if (savedWorkout) {
        navigate(`/workout/${savedWorkout.id}`);
      }
    } catch (error: any) {
      console.error('Error generating workout:', error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: error.message || 'Failed to generate workout. Please try again.',
      });
      setStep('checkin');
    }
  };

  if (authLoading || profileLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          {step === 'checkin' && (
            <motion.div
              key="checkin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Header */}
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-primary mb-4"
                >
                  <Sparkles className="w-8 h-8 text-primary-foreground" />
                </motion.div>
                <h1 className="text-2xl font-bold text-foreground">Daily Check-in</h1>
                <p className="text-muted-foreground mt-2">
                  Tell us how you're feeling so we can create the perfect workout for today.
                </p>
              </div>

              {/* Warmup Question */}
              <GlassCard>
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-semibold">Did you warm up already?</Label>
                    <p className="text-sm text-muted-foreground">
                      We'll include a warm-up if you haven't
                    </p>
                  </div>
                  <Switch checked={didWarmup} onCheckedChange={setDidWarmup} />
                </div>
              </GlassCard>

              {/* Time Selection */}
              <GlassCard>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-base font-semibold">Available Time</Label>
                      <p className="text-sm text-muted-foreground">How long can you work out?</p>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/20">
                      <Clock className="w-4 h-4 text-primary" />
                      <span className="font-bold text-primary">{availableTime} min</span>
                    </div>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    {timePresets.map(time => (
                      <button
                        key={time}
                        onClick={() => setAvailableTime(time)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                          availableTime === time
                            ? 'gradient-primary text-primary-foreground shadow-lg'
                            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                        }`}
                      >
                        {time} min
                      </button>
                    ))}
                  </div>

                  <Slider
                    value={[availableTime]}
                    onValueChange={(vals) => setAvailableTime(vals[0])}
                    min={10}
                    max={90}
                    step={5}
                    className="mt-2"
                  />
                </div>
              </GlassCard>

              {/* Daily Status */}
              <GlassCard>
                <div className="space-y-4">
                  <div>
                    <Label className="text-base font-semibold">How are you feeling today?</Label>
                    <p className="text-sm text-muted-foreground">
                      This helps us adjust the intensity
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {statusOptions.map(option => {
                      const Icon = option.icon;
                      return (
                        <button
                          key={option.value}
                          onClick={() => setDailyStatus(option.value)}
                          className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all border ${
                            dailyStatus === option.value
                              ? 'bg-primary/20 border-primary'
                              : 'bg-secondary/50 border-transparent hover:border-border'
                          }`}
                        >
                          <div
                            className={`flex items-center justify-center w-10 h-10 rounded-lg ${
                              dailyStatus === option.value
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-secondary text-muted-foreground'
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{option.label}</p>
                            <p className="text-xs text-muted-foreground">{option.description}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </GlassCard>

              {/* Generate Button */}
              <GradientButton
                size="xl"
                className="w-full"
                onClick={handleGenerateWorkout}
              >
                Generate My Workout
                <ArrowRight className="w-5 h-5" />
              </GradientButton>
            </motion.div>
          )}

          {step === 'generating' && (
            <motion.div
              key="generating"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center justify-center min-h-[60vh] text-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mb-6"
              >
                <Sparkles className="w-10 h-10 text-primary-foreground" />
              </motion.div>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                Creating Your Workout...
              </h2>
              <p className="text-muted-foreground">
                Our AI is designing the perfect routine based on your preferences.
              </p>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 3 }}
                className="h-1 bg-primary rounded-full mt-8 max-w-xs"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
