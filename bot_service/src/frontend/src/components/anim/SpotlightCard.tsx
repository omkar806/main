import React from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { clsx } from 'clsx';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  intensity?: number;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({ children, className, intensity = 0.3, ...rest }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const background = useTransform([x, y], ([latestX, latestY]) => {
    return `radial-gradient(circle at ${latestX}px ${latestY}px, rgba(255,255,255,${intensity}), transparent 70%)`;
  });

  return (
    <motion.div
      onMouseMove={(e) => {
        const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        x.set(e.clientX - rect.left);
        y.set(e.clientY - rect.top);
      }}
      style={{ '--spotlight': background as any }}
      className={clsx(
        'group relative overflow-hidden rounded-xl border p-5 transition',
        // Light mode surface + dark mode surface
        'border-neutral-200 dark:border-neutral-800 bg-white/70 dark:bg-neutral-950/60 backdrop-blur-sm',
        'hover:border-neutral-300 dark:hover:border-neutral-700',
        'before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity group-hover:before:opacity-100 before:[background:var(--spotlight)]',
        className
      )}
      {...rest}
    >
      {children}
    </motion.div>
  );
};
