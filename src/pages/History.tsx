import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import {
  CalendarDays,
  Clock,
  Flame,
  Trophy,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useWorkouts } from '@/hooks/useWorkouts';
import { Layout } from '@/components/layout/Layout';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Skeleton } from '@/components/ui/skeleton';

export default function History() {
  const { user, loading: authLoading } = useAuth();
  const { workouts, getStreak, getWeeklyStats, loading } = useWorkouts();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  if (loading || authLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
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

  const formatDailyStatus = (status: string | null) => {
    if (!status) return 'Normal';
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <Layout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Header */}
        <motion.div variants={itemVariants}>
          <h1 className="text-2xl font-bold text-foreground mb-2">Workout History</h1>
          <p className="text-muted-foreground">Track your progress and stay motivated!</p>
        </motion.div>

        {/* Stats Overview */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
          <GlassCard className="text-center py-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-energy/20 mx-auto mb-2">
              <Flame className="w-6 h-6 text-energy" />
            </div>
            <p className="text-3xl font-bold text-foreground">{streak}</p>
            <p className="text-sm text-muted-foreground">Day Streak</p>
          </GlassCard>

          <GlassCard className="text-center py-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-success/20 mx-auto mb-2">
              <TrendingUp className="w-6 h-6 text-success" />
            </div>
            <p className="text-3xl font-bold text-foreground">{workouts.filter(w => w.completed).length}</p>
            <p className="text-sm text-muted-foreground">Total Workouts</p>
          </GlassCard>
        </motion.div>

        {/* Weekly Summary */}
        <motion.div variants={itemVariants}>
          <GlassCard>
            <h3 className="font-semibold text-foreground mb-4">This Week</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/20">
                  <CalendarDays className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-bold text-foreground">{weeklyStats.workoutsCompleted}</p>
                  <p className="text-xs text-muted-foreground">Workouts</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent/20">
                  <Clock className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-xl font-bold text-foreground">{weeklyStats.totalMinutes}</p>
                  <p className="text-xs text-muted-foreground">Minutes</p>
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Workout List */}
        <motion.div variants={itemVariants}>
          <h3 className="font-semibold text-foreground mb-4">Recent Workouts</h3>
          {workouts.length === 0 ? (
            <GlassCard className="text-center py-12">
              <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No workouts yet. Start your first one!</p>
            </GlassCard>
          ) : (
            <div className="space-y-3">
              {workouts.map((workout, index) => (
                <motion.div
                  key={workout.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <GlassCard
                    animate={false}
                    className="cursor-pointer hover:border-primary/50 transition-all"
                    onClick={() => workout.completed ? null : navigate(`/workout/${workout.id}`)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${
                          workout.completed ? 'bg-success/20' : 'bg-warning/20'
                        }`}>
                          {workout.completed ? (
                            <Trophy className="w-6 h-6 text-success" />
                          ) : (
                            <Clock className="w-6 h-6 text-warning" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">
                            {format(new Date(workout.date), 'EEEE, MMM d')}
                          </p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{workout.available_time} min planned</span>
                            {workout.duration_minutes && (
                              <>
                                <span>•</span>
                                <span>{workout.duration_minutes} min actual</span>
                              </>
                            )}
                          </div>
                          <StatusBadge
                            status={formatDailyStatus(workout.daily_status)}
                            variant="default"
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </div>
                    {workout.notes && (
                      <p className="mt-3 pt-3 border-t border-border text-sm text-muted-foreground italic">
                        "{workout.notes}"
                      </p>
                    )}
                  </GlassCard>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </Layout>
  );
}
