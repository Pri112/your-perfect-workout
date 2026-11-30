import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { GradientButton } from '@/components/ui/GradientButton';

interface AdBreakProps {
  title: string;
  seconds?: number;
  continueLabel: string;
  onDone: () => void;
}

// Full-screen ad break. The ad slot is a placeholder until an ad network is connected.
export function AdBreak({ title, seconds = 5, continueLabel, onDone }: AdBreakProps) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft(l => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-background/95 backdrop-blur-sm p-4"
    >
      <GlassCard className="text-center max-w-md w-full">
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Advertisement</p>
        <h2 className="text-xl font-bold text-foreground mb-4">{title}</h2>
        <div className="aspect-video w-full rounded-xl gradient-energy flex flex-col items-center justify-center text-primary-foreground mb-6 p-6">
          <p className="text-2xl font-bold">MyPerfectWorkout Pro</p>
          <p className="text-sm opacity-90">Your sponsor's message appears here</p>
        </div>
        <GradientButton size="lg" className="w-full" disabled={left > 0} onClick={onDone}>
          {left > 0 ? `${continueLabel} in ${left}s` : continueLabel}
        </GradientButton>
      </GlassCard>
    </motion.div>
  );
}
