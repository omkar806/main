import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { clsx } from 'clsx';

export const AuroraBackground: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => {
  const prefersReduced = useReducedMotion();
  return (
    <div className={clsx(
      'relative overflow-hidden rounded-2xl border backdrop-blur-md',
      // Light mode: subtle gradient panel; Dark mode: keep existing translucent dark panel
      'border-neutral-200 dark:border-neutral-800/60 bg-gradient-to-br from-white/90 via-white/80 to-neutral-50/90 dark:from-neutral-900/60 dark:via-neutral-900/60 dark:to-neutral-900/60',
      className
    )}>
      {!prefersReduced && (
        <div className="pointer-events-none absolute inset-0">
            <motion.div
              className="absolute -top-1/2 -left-1/2 h-[140%] w-[140%] rounded-full bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 blur-3xl"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 60, ease: 'linear' }}
            />
            <motion.div
              className="absolute top-1/3 left-1/4 h-[60%] w-[60%] rounded-full bg-gradient-to-tr from-indigo-400/10 via-transparent to-pink-400/10 blur-2xl"
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 80, ease: 'linear' }}
            />
        </div>
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
