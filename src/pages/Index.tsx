import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Dumbbell, Flame, Clock, Trophy, ArrowRight, Zap, CalendarDays } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useWorkouts } from '@/hooks/useWorkouts';
import { Layout } from '@/components/layout/Layout';
import { GradientButton } from '@/components/ui/GradientButton';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const { todayWorkout, getStreak, getWeeklyStats, loading: workoutsLoading } = useWorkouts();
  const navigate = useNavigate();

  const loading = authLoading || profileLoading || workoutsLoading;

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

  if (loading || !user) {
    return (
      <Layout>
        <div className="space-y-6">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <div className="grid grid-cols-3 gap-4">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      </Layout>
    );
  }

  const streak = getStreak();
  const weeklyStats = getWeeklyStats();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <Layout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Welcome Hero */}
        <motion.div variants={itemVariants}>
          <GlassCard className="relative overflow-hidden">
            <div className="absolute inset-0 gradient-primary opacity-10" />
            <div className="relative z-10">
              <div className="flex items-start justify-between">
                <div>
                  <StatusBadge
                    status={streak > 0 ? `🔥 ${streak} day streak!` : '💪 Let\'s get moving!'}
                    variant={streak > 0 ? 'energy' : 'default'}
                    className="mb-3"
                  />
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                    Welcome back!
                  </h1>
                  <p className="text-muted-foreground">
                    {todayWorkout
                      ? 'You have a workout ready for today. Let\'s crush it!'
                      : 'Ready to start your workout? Let\'s generate something great!'}
                  </p>
                </div>
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="hidden md:flex items-center justify-center w-20 h-20 rounded-2xl gradient-primary"
                >
                  <Dumbbell className="w-10 h-10 text-primary-foreground" />
                </motion.div>
              </div>

              <div className="mt-6">
                <Link to="/workout">
                  <GradientButton size="lg" className="w-full md:w-auto">
                    {todayWorkout ? 'Continue Workout' : 'Start Today\'s Workout'}
                    <ArrowRight className="w-5 h-5" />
                  </GradientButton>
                </Link>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Stats Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-3 gap-4">
          <GlassCard className="text-center py-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-energy/20 mx-auto mb-2">
              <Flame className="w-6 h-6 text-energy" />
            </div>
            <p className="text-2xl font-bold text-foreground">{streak}</p>
            <p className="text-xs text-muted-foreground">Day Streak</p>
          </GlassCard>

          <GlassCard className="text-center py-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/20 mx-auto mb-2">
              <CalendarDays className="w-6 h-6 text-primary" />
            </div>
            <p className="text-2xl font-bold text-foreground">{weeklyStats.workoutsCompleted}</p>
            <p className="text-xs text-muted-foreground">This Week</p>
          </GlassCard>

          <GlassCard className="text-center py-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-accent/20 mx-auto mb-2">
              <Clock className="w-6 h-6 text-accent" />
            </div>
            <p className="text-2xl font-bold text-foreground">{weeklyStats.totalMinutes}</p>
            <p className="text-xs text-muted-foreground">Minutes</p>
          </GlassCard>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={itemVariants}>
          <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link to="/workout">
              <GlassCard className="group cursor-pointer hover:border-primary/50 transition-all">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl gradient-primary">
                    <Zap className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      Generate Workout
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      AI-powered workout based on how you feel today
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </GlassCard>
            </Link>

            <Link to="/history">
              <GlassCard className="group cursor-pointer hover:border-accent/50 transition-all">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl gradient-energy">
                    <Trophy className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground group-hover:text-accent transition-colors">
                      View Progress
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Check your workout history and stats
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-accent transition-colors" />
                </div>
              </GlassCard>
            </Link>
          </div>
        </motion.div>

        {/* Today's Status */}
        {todayWorkout && (
          <motion.div variants={itemVariants}>
            <GlassCard>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Today's Workout</h3>
                <StatusBadge
                  status={todayWorkout.completed ? 'Completed' : 'In Progress'}
                  variant={todayWorkout.completed ? 'success' : 'warning'}
                />
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {todayWorkout.available_time} min planned
                </span>
                {todayWorkout.duration_minutes && (
                  <span className="flex items-center gap-1">
                    <Trophy className="w-4 h-4" />
                    {todayWorkout.duration_minutes} min completed
                  </span>
                )}
              </div>
            </GlassCard>
          </motion.div>
        )}
      </motion.div>
    </Layout>
  );
}
