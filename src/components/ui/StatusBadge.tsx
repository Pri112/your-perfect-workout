import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'success' | 'warning' | 'energy' | 'accent';
  className?: string;
}

const variantStyles = {
  default: "bg-secondary text-secondary-foreground",
  success: "bg-success/20 text-success border border-success/30",
  warning: "bg-warning/20 text-warning border border-warning/30",
  energy: "bg-energy/20 text-energy border border-energy/30",
  accent: "bg-accent/20 text-accent border border-accent/30",
};

export function StatusBadge({ status, variant = 'default', className }: StatusBadgeProps) {
  return (
    <motion.span
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        variantStyles[variant],
        className
      )}
    >
      {status}
    </motion.span>
  );
}
