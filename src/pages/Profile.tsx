import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, Loader2, Dumbbell, Target, User, Heart } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { Layout } from '@/components/layout/Layout';
import { GradientButton } from '@/components/ui/GradientButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/integrations/supabase/types';

type Gender = Database['public']['Enums']['gender'];
type FitnessGoal = Database['public']['Enums']['fitness_goal'];

const goalOptions: { value: FitnessGoal; label: string; emoji: string }[] = [
  { value: 'build_muscle', label: 'Build Muscle', emoji: '💪' },
  { value: 'lose_weight', label: 'Lose Weight', emoji: '🔥' },
  { value: 'improve_endurance', label: 'Improve Endurance', emoji: '🏃' },
  { value: 'increase_flexibility', label: 'Increase Flexibility', emoji: '🧘' },
  { value: 'general_fitness', label: 'General Fitness', emoji: '⭐' },
];

const genderOptions: { value: Gender; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

export default function Profile() {
  const { user, loading: authLoading } = useAuth();
  const {
    profile,
    equipment,
    userEquipment,
    userGoals,
    loading: profileLoading,
    updateProfile,
    saveEquipment,
    saveGoals,
  } = useProfile();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<FitnessGoal[]>([]);
  const [gender, setGender] = useState<Gender | ''>('');
  const [medicalConditions, setMedicalConditions] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (profile) {
      setGender(profile.gender || '');
      setMedicalConditions(profile.medical_conditions || '');
    }
    setSelectedEquipment(userEquipment);
    setSelectedGoals(userGoals);
  }, [profile, userEquipment, userGoals]);

  const handleEquipmentToggle = (equipmentId: string) => {
    setSelectedEquipment(prev =>
      prev.includes(equipmentId)
        ? prev.filter(id => id !== equipmentId)
        : [...prev, equipmentId]
    );
  };

  const handleGoalToggle = (goal: FitnessGoal) => {
    setSelectedGoals(prev =>
      prev.includes(goal)
        ? prev.filter(g => g !== goal)
        : [...prev, goal]
    );
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      // Update profile
      const { error: profileError } = await updateProfile({
        gender: gender as Gender,
        medical_conditions: medicalConditions,
      });
      if (profileError) throw profileError;

      // Save equipment
      const { error: equipmentError } = await saveEquipment(selectedEquipment);
      if (equipmentError) throw equipmentError;

      // Save goals
      const { error: goalsError } = await saveGoals(selectedGoals);
      if (goalsError) throw goalsError;

      toast({
        title: 'Profile Updated! ✓',
        description: 'Your preferences have been saved.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to save profile.',
      });
    } finally {
      setSaving(false);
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

  const groupedEquipment = equipment.reduce((acc, eq) => {
    if (!acc[eq.category]) acc[eq.category] = [];
    acc[eq.category].push(eq);
    return acc;
  }, {} as Record<string, typeof equipment>);

  const categoryLabels: Record<string, string> = {
    free_weights: '🏋️ Free Weights',
    resistance: '🎯 Resistance',
    bodyweight: '🤸 Bodyweight',
    equipment: '🔧 Equipment',
    machines: '⚙️ Machines',
    cardio: '❤️ Cardio',
    accessories: '🎒 Accessories',
  };

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto space-y-6"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Profile Settings</h1>
          <p className="text-muted-foreground">Update your fitness preferences and equipment.</p>
        </div>

        {/* Equipment Section */}
        <GlassCard>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/20">
              <Dumbbell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Equipment</h2>
              <p className="text-sm text-muted-foreground">What do you have access to?</p>
            </div>
          </div>

          <div className="space-y-4">
            {Object.entries(groupedEquipment).map(([category, items]) => (
              <div key={category}>
                <h3 className="text-sm font-semibold text-foreground mb-2">
                  {categoryLabels[category] || category}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {items.map(eq => (
                    <label
                      key={eq.id}
                      className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all text-sm ${
                        selectedEquipment.includes(eq.id)
                          ? 'bg-primary/20 border border-primary'
                          : 'bg-secondary/50 border border-transparent hover:border-border'
                      }`}
                    >
                      <Checkbox
                        checked={selectedEquipment.includes(eq.id)}
                        onCheckedChange={() => handleEquipmentToggle(eq.id)}
                      />
                      <span className="font-medium">{eq.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Goals Section */}
        <GlassCard>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent/20">
              <Target className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Fitness Goals</h2>
              <p className="text-sm text-muted-foreground">What are you working towards?</p>
            </div>
          </div>

          <div className="grid gap-2">
            {goalOptions.map(goal => (
              <label
                key={goal.value}
                className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border ${
                  selectedGoals.includes(goal.value)
                    ? 'bg-primary/20 border-primary'
                    : 'bg-secondary/50 border-transparent hover:border-border'
                }`}
              >
                <Checkbox
                  checked={selectedGoals.includes(goal.value)}
                  onCheckedChange={() => handleGoalToggle(goal.value)}
                />
                <span className="text-lg">{goal.emoji}</span>
                <span className="font-medium">{goal.label}</span>
              </label>
            ))}
          </div>
        </GlassCard>

        {/* Personal Info Section */}
        <GlassCard>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-energy/20">
              <User className="w-5 h-5 text-energy" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Personal Information</h2>
              <p className="text-sm text-muted-foreground">Helps us personalize workouts</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="gender">Gender</Label>
            <Select value={gender} onValueChange={(val) => setGender(val as Gender)}>
              <SelectTrigger className="rounded-xl bg-secondary/50">
                <SelectValue placeholder="Select your gender" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                {genderOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </GlassCard>

        {/* Health Section */}
        <GlassCard>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-destructive/20">
              <Heart className="w-5 h-5 text-destructive" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Health Considerations</h2>
              <p className="text-sm text-muted-foreground">Keep you safe during workouts</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="medical">Medical Conditions or Limitations</Label>
            <Textarea
              id="medical"
              placeholder="e.g., Lower back pain, knee issues, heart condition..."
              value={medicalConditions}
              onChange={(e) => setMedicalConditions(e.target.value)}
              className="min-h-[100px] rounded-xl bg-secondary/50"
            />
          </div>
        </GlassCard>

        {/* Save Button */}
        <GradientButton
          size="lg"
          className="w-full"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Changes
            </>
          )}
        </GradientButton>
      </motion.div>
    </Layout>
  );
}
