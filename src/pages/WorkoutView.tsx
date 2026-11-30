import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Clock,
  Play,
  Pause,
  SkipForward,
  Trophy,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useWorkouts, type Exercise, type WorkoutRoutine } from '@/hooks/useWorkouts';
import { Layout } from '@/components/layout/Layout';
import { GradientButton } from '@/components/ui/GradientButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { AdBreak } from '@/components/ads/AdBreak';

export default function WorkoutView() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const { workouts, updateWorkout, completeWorkout, loading: workoutsLoading } = useWorkouts();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [workout, setWorkout] = useState<typeof workouts[0] | null>(null);
  const [currentSection, setCurrentSection] = useState<'warmup' | 'main' | 'cooldown'>('warmup');
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [expandedExercise, setExpandedExercise] = useState<number | null>(null);
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(new Set());
  const [isResting, setIsResting] = useState(false);
  const [restTime, setRestTime] = useState(0);
  const [notes, setNotes] = useState('');
  const [showComplete, setShowComplete] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());
  const [preAdDone, setPreAdDone] = useState(false);
  const [showEndAd, setShowEndAd] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!workoutsLoading && id) {
      const found = workouts.find(w => w.id === id);
      if (found) {
        setWorkout(found);
        // Start with warmup if available, otherwise main
        if (!found.warmup_routine && found.main_workout) {
          setCurrentSection('main');
        }
      } else {
        navigate('/workout');
      }
    }
  }, [workouts, workoutsLoading, id, navigate]);

  // Rest timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isResting && restTime > 0) {
      interval = setInterval(() => {
        setRestTime(prev => {
          if (prev <= 1) {
            setIsResting(false);
            toast({ title: 'Rest complete!', description: 'Time for the next set!' });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isResting, restTime, toast]);

  if (workout && !workout.completed && !preAdDone) {
    return (
      <Layout>
        <AdBreak
          title="Your workout starts right after this"
          continueLabel="Start workout"
          onDone={() => { setPreAdDone(true); setStartTime(Date.now()); }}
        />
      </Layout>
    );
  }

  if (!workout) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-muted-foreground">Loading workout...</p>
        </div>
      </Layout>
    );
  }

  const warmupRoutine = workout.warmup_routine as unknown as WorkoutRoutine | null;
  const mainWorkout = workout.main_workout as unknown as WorkoutRoutine;
  const cooldownRoutine = workout.cooldown_routine as unknown as WorkoutRoutine | null;

  const getCurrentExercises = (): Exercise[] => {
    switch (currentSection) {
      case 'warmup':
        return warmupRoutine?.exercises || [];
      case 'main':
        return mainWorkout?.exercises || [];
      case 'cooldown':
        return cooldownRoutine?.exercises || [];
      default:
        return [];
    }
  };

  const exercises = getCurrentExercises();
  const currentExercise = exercises[currentExerciseIndex];

  const getTotalExercises = () => {
    let total = mainWorkout?.exercises?.length || 0;
    if (warmupRoutine?.exercises) total += warmupRoutine.exercises.length;
    if (cooldownRoutine?.exercises) total += cooldownRoutine.exercises.length;
    return total;
  };

  const getCompletedCount = () => completedExercises.size;

  const progress = (getCompletedCount() / getTotalExercises()) * 100;

  const handleExerciseComplete = (exerciseId: string) => {
    setCompletedExercises(prev => {
      const newSet = new Set(prev);
      newSet.add(exerciseId);
      return newSet;
    });

    // Move to next exercise
    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex(prev => prev + 1);
    } else {
      // Move to next section
      if (currentSection === 'warmup') {
        setCurrentSection('main');
        setCurrentExerciseIndex(0);
      } else if (currentSection === 'main' && cooldownRoutine) {
        setCurrentSection('cooldown');
        setCurrentExerciseIndex(0);
      } else {
        setShowComplete(true);
      }
    }
  };

  const startRest = (seconds: number) => {
    setRestTime(seconds);
    setIsResting(true);
  };

  const handleCompleteWorkout = async () => {
    const durationMinutes = Math.round((Date.now() - startTime) / 60000);
    const { error } = await completeWorkout(workout.id, durationMinutes, notes || undefined);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to save workout. Please try again.',
      });
    } else {
      toast({
        title: 'Workout Complete! 🎉',
        description: `Great job! You worked out for ${durationMinutes} minutes.`,
      });
      navigate('/');
    }
  };

  const exerciseKey = (section: string, index: number) => `${section}-${index}`;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <StatusBadge
            status={`${Math.round(progress)}% Complete`}
            variant={progress === 100 ? 'success' : 'default'}
          />
        </div>

        {/* Progress Bar */}
        <GlassCard className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Progress</span>
            <span className="text-sm text-muted-foreground">
              {getCompletedCount()} / {getTotalExercises()} exercises
            </span>
          </div>
          <Progress value={progress} className="h-3" />
        </GlassCard>

        {/* Section Tabs */}
        <div className="flex gap-2 mb-6">
          {warmupRoutine && (
            <button
              onClick={() => { setCurrentSection('warmup'); setCurrentExerciseIndex(0); }}
              className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all ${
                currentSection === 'warmup'
                  ? 'gradient-cool text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground'
              }`}
            >
              Warm-up
            </button>
          )}
          <button
            onClick={() => { setCurrentSection('main'); setCurrentExerciseIndex(0); }}
            className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all ${
              currentSection === 'main'
                ? 'gradient-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground'
            }`}
          >
            Workout
          </button>
          {cooldownRoutine && (
            <button
              onClick={() => { setCurrentSection('cooldown'); setCurrentExerciseIndex(0); }}
              className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all ${
                currentSection === 'cooldown'
                  ? 'gradient-energy text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground'
              }`}
            >
              Cool-down
            </button>
          )}
        </div>

        {/* Rest Timer Overlay */}
        <AnimatePresence>
          {isResting && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm"
            >
              <GlassCard className="text-center max-w-sm mx-4">
                <h2 className="text-xl font-bold text-foreground mb-2">Rest Time</h2>
                <motion.div
                  key={restTime}
                  initial={{ scale: 1.2 }}
                  animate={{ scale: 1 }}
                  className="text-6xl font-bold text-gradient-primary my-6"
                >
                  {restTime}
                </motion.div>
                <p className="text-muted-foreground mb-6">seconds remaining</p>
                <div className="flex gap-4 justify-center">
                  <Button variant="outline" onClick={() => setIsResting(false)}>
                    <SkipForward className="w-4 h-4 mr-2" />
                    Skip
                  </Button>
                  <Button variant="outline" onClick={() => setRestTime(prev => prev + 15)}>
                    +15s
                  </Button>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        {showEndAd && (
          <AdBreak
            title="Watch to log your streak"
            continueLabel="Log my streak"
            onDone={() => { setShowEndAd(false); handleCompleteWorkout(); }}
          />
        )}

        {/* Complete Modal */}
        <AnimatePresence>
          {showComplete && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm p-4"
            >
              <GlassCard className="text-center max-w-md w-full">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center mx-auto mb-4"
                >
                  <Trophy className="w-10 h-10 text-primary-foreground" />
                </motion.div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Workout Complete!</h2>
                <p className="text-muted-foreground mb-6">
                  Amazing work! How did it feel?
                </p>

                <div className="space-y-4 mb-6">
                  <Textarea
                    placeholder="Add any notes about this workout... (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="rounded-xl"
                  />
                </div>

                <GradientButton
                  size="lg"
                  className="w-full"
                  onClick={() => setShowEndAd(true)}
                >
                  Finish Workout
                  <Check className="w-5 h-5" />
                </GradientButton>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Exercise List */}
        <div className="space-y-4">
          {exercises.map((exercise, index) => {
            const key = exerciseKey(currentSection, index);
            const isCompleted = completedExercises.has(key);
            const isCurrent = index === currentExerciseIndex;
            const isExpanded = expandedExercise === index;

            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <GlassCard
                  animate={false}
                  className={`transition-all ${
                    isCurrent ? 'ring-2 ring-primary' : ''
                  } ${isCompleted ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start gap-4">
                    {/* Completion indicator */}
                    <button
                      onClick={() => !isCompleted && handleExerciseComplete(key)}
                      className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                        isCompleted
                          ? 'bg-success text-success-foreground'
                          : 'bg-secondary hover:bg-primary hover:text-primary-foreground'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        <span className="text-sm font-bold">{index + 1}</span>
                      )}
                    </button>

                    {/* Exercise info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className={`font-semibold ${isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                          {exercise.name}
                        </h3>
                        <button
                          onClick={() => setExpandedExercise(isExpanded ? null : index)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {exercise.sets} sets × {exercise.reps}
                      </p>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-4 pt-4 border-t border-border space-y-3">
                              <p className="text-sm text-foreground">{exercise.instructions}</p>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Clock className="w-4 h-4" />
                                <span>Rest: {exercise.rest}</span>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Action buttons for current exercise */}
                  {isCurrent && !isCompleted && (
                    <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startRest(parseInt(exercise.rest) || 60)}
                        className="flex-1"
                      >
                        <Clock className="w-4 h-4 mr-2" />
                        Start Rest ({exercise.rest})
                      </Button>
                      <GradientButton
                        size="sm"
                        onClick={() => handleExerciseComplete(key)}
                        className="flex-1"
                      >
                        <Check className="w-4 h-4 mr-2" />
                        Complete
                      </GradientButton>
                    </div>
                  )}
                </GlassCard>
              </motion.div>
            );
          })}
        </div>

        {/* Finish Button */}
        {!showComplete && (
          <div className="mt-8">
            <GradientButton
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => setShowComplete(true)}
            >
              <Trophy className="w-5 h-5 mr-2" />
              Finish Workout Early
            </GradientButton>
          </div>
        )}
      </div>
    </Layout>
  );
}
