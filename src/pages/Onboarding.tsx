import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, Dumbbell, Target, User, Heart, Sparkles } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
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

const steps = [
  { id: 1, title: 'Equipment', icon: Dumbbell, description: 'What do you have?' },
  { id: 2, title: 'Goals', icon: Target, description: 'What do you want?' },
  { id: 3, title: 'About You', icon: User, description: 'A bit about you' },
  { id: 4, title: 'Health', icon: Heart, description: 'Stay safe' },
];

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

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<FitnessGoal[]>([]);
  const [gender, setGender] = useState<Gender | ''>('');
  const [medicalConditions, setMedicalConditions] = useState('');
  const [loading, setLoading] = useState(false);

  const { equipment, createProfile, saveEquipment, saveGoals, completeOnboarding } = useProfile();
  const navigate = useNavigate();
  const { toast } = useToast();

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

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleComplete = async () => {
    if (!gender) {
      toast({
        variant: 'destructive',
        title: 'Required Field',
        description: 'Please select your gender.',
      });
      return;
    }

    setLoading(true);

    try {
      // Create profile
      const { error: profileError } = await createProfile({
        gender: gender as Gender,
        medicalConditions,
      });
      if (profileError) throw profileError;

      // Save equipment
      const { error: equipmentError } = await saveEquipment(selectedEquipment);
      if (equipmentError) throw equipmentError;

      // Save goals
      const { error: goalsError } = await saveGoals(selectedGoals);
      if (goalsError) throw goalsError;

      // Complete onboarding
      const { error: completeError } = await completeOnboarding();
      if (completeError) throw completeError;

      toast({
        title: 'Profile Complete! 🎉',
        description: 'You\'re all set to start your fitness journey!',
      });

      navigate('/');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to save profile. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return true; // Equipment is optional
      case 2:
        return selectedGoals.length > 0;
      case 3:
        return !!gender;
      case 4:
        return true; // Medical conditions are optional
      default:
        return false;
    }
  };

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
    <div className="min-h-screen gradient-dark p-4 md:p-8">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-2xl mx-auto relative z-10">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{
                    scale: currentStep >= step.id ? 1 : 0.8,
                    backgroundColor: currentStep >= step.id ? 'hsl(var(--primary))' : 'hsl(var(--secondary))',
                  }}
                  className={`flex items-center justify-center w-12 h-12 rounded-xl ${
                    currentStep >= step.id ? 'text-primary-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {currentStep > step.id ? (
                    <Check className="w-6 h-6" />
                  ) : (
                    <step.icon className="w-6 h-6" />
                  )}
                </motion.div>
                {index < steps.length - 1 && (
                  <div
                    className={`hidden md:block w-16 h-1 mx-2 rounded-full transition-colors ${
                      currentStep > step.id ? 'bg-primary' : 'bg-secondary'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white">{steps[currentStep - 1].title}</h2>
            <p className="text-white/60">{steps[currentStep - 1].description}</p>
          </div>
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <GlassCard animate={false} className="mb-6">
              {currentStep === 1 && (
                <div className="space-y-6">
                  <p className="text-muted-foreground text-center">
                    Select all the equipment you have access to. Don't worry, you can always update this later!
                  </p>
                  {Object.entries(groupedEquipment).map(([category, items]) => (
                    <div key={category}>
                      <h3 className="text-sm font-semibold text-foreground mb-3">
                        {categoryLabels[category] || category}
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        {items.map(eq => (
                          <label
                            key={eq.id}
                            className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border ${
                              selectedEquipment.includes(eq.id)
                                ? 'bg-primary/20 border-primary'
                                : 'bg-secondary/50 border-transparent hover:border-border'
                            }`}
                          >
                            <Checkbox
                              checked={selectedEquipment.includes(eq.id)}
                              onCheckedChange={() => handleEquipmentToggle(eq.id)}
                            />
                            <span className="text-sm font-medium">{eq.name}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-4">
                  <p className="text-muted-foreground text-center mb-6">
                    What are your fitness goals? Select all that apply.
                  </p>
                  <div className="grid gap-3">
                    {goalOptions.map(goal => (
                      <label
                        key={goal.value}
                        className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all border ${
                          selectedGoals.includes(goal.value)
                            ? 'bg-primary/20 border-primary'
                            : 'bg-secondary/50 border-transparent hover:border-border'
                        }`}
                      >
                        <Checkbox
                          checked={selectedGoals.includes(goal.value)}
                          onCheckedChange={() => handleGoalToggle(goal.value)}
                        />
                        <span className="text-2xl">{goal.emoji}</span>
                        <span className="text-base font-medium">{goal.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-6">
                  <p className="text-muted-foreground text-center mb-6">
                    Help us personalize your workouts even more.
                  </p>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select value={gender} onValueChange={(val) => setGender(val as Gender)}>
                      <SelectTrigger className="h-12 rounded-xl bg-secondary/50">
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
                    <p className="text-xs text-muted-foreground">
                      This helps us tailor workouts considering hormonal factors and typical training differences.
                    </p>
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-6">
                  <p className="text-muted-foreground text-center mb-6">
                    Let us know about any health considerations so we can keep you safe.
                  </p>
                  <div className="space-y-2">
                    <Label htmlFor="medical">Medical Conditions or Limitations</Label>
                    <Textarea
                      id="medical"
                      placeholder="e.g., Lower back pain, knee issues, heart condition, pregnancy..."
                      value={medicalConditions}
                      onChange={(e) => setMedicalConditions(e.target.value)}
                      className="min-h-[120px] rounded-xl bg-secondary/50"
                    />
                    <p className="text-xs text-muted-foreground">
                      This information helps our AI avoid exercises that could cause injury or discomfort.
                    </p>
                  </div>

                  {/* Summary */}
                  <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                    <h4 className="font-semibold text-primary flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4" />
                      Ready to go!
                    </h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>✓ {selectedEquipment.length} equipment items selected</li>
                      <li>✓ {selectedGoals.length} fitness goals set</li>
                      <li>✓ Profile personalization complete</li>
                    </ul>
                  </div>
                </div>
              )}
            </GlassCard>

            {/* Navigation */}
            <div className="flex justify-between gap-4">
              {currentStep > 1 ? (
                <GradientButton variant="outline" onClick={handleBack}>
                  <ArrowLeft className="w-5 h-5" />
                  Back
                </GradientButton>
              ) : (
                <div />
              )}

              {currentStep < 4 ? (
                <GradientButton onClick={handleNext} disabled={!canProceed()}>
                  Next
                  <ArrowRight className="w-5 h-5" />
                </GradientButton>
              ) : (
                <GradientButton
                  variant="energy"
                  onClick={handleComplete}
                  disabled={loading}
                >
                  {loading ? 'Saving...' : 'Start My Journey'}
                  <Sparkles className="w-5 h-5" />
                </GradientButton>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
