import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { clsx } from 'clsx';

/**
 * BeamsBackground
 * A soft animated "light beams" background inspired by the visual style of reactbits.dev
 * Implementation is original (not copied) and uses blurred vertical gradients that gently
 * drift to create depth. A radial mask keeps focus toward the center.
 */
export const BeamsBackground: React.FC<{
  className?: string;         // Additional classes for outer container
  children?: React.ReactNode; // Content inside
  beams?: number;             // number of animated light columns
  colors?: string[];          // tailwind color utility strings (from-* via-* to-*) applied cyclically
  blurStrength?: string;      // tailwind blur utility (e.g. 'blur-2xl')
  unstyled?: boolean;         // If true, omit default rounded panel look (useful for full screen)
}> = ({
  className,
  children,
  beams = 8,
  colors = [
    'from-indigo-500/0 via-indigo-400/15 to-transparent',
    'from-purple-500/0 via-purple-400/15 to-transparent',
    'from-pink-500/0 via-pink-400/15 to-transparent',
  ],
  blurStrength = 'blur-3xl',
  unstyled = false,
}) => {
  const prefersReduced = useReducedMotion();
  const list = Array.from({ length: beams });

  return (
    <div className={clsx(
      'relative overflow-hidden',
      !unstyled && 'rounded-2xl border border-neutral-800/60 bg-neutral-950/70 backdrop-blur-sm',
      className
    )}>
      {/* Animated beams layer */}
      {!prefersReduced && (
        <div className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(circle_at_center,white,transparent_75%)]" aria-hidden>
          {list.map((_, i) => {
            const delay = (i / list.length) * 4; // stagger
            const duration = 10 + (i % 3) * 6;   // varied speed
            const color = colors[i % colors.length];
            const left = `${(i / (list.length - 1 || 1)) * 100}%`;
            return (
              <motion.div
                key={i}
                className={clsx(
                  'absolute top-[-30%] h-[160%] w-40 -translate-x-1/2 rotate-12 rounded-full bg-gradient-to-b',
                  color,
                  blurStrength,
                  'mix-blend-screen'
                )}
                style={{ left }}
                initial={{ y: '-15%', opacity: 0.4 + (i % 3) * 0.1 }}
                animate={{ y: '15%' }}
                transition={{ repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut', duration, delay }}
              />
            );
          })}
          {/* Subtle diagonal grain / scanlines overlay */}
          <div className="absolute inset-0 opacity-30 mix-blend-overlay [background:repeating-linear-gradient(45deg,rgba(255,255,255,0)_0_10px,rgba(255,255,255,0.045)_10px_20px)]" />
          {/* Vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.55)_75%)]" />
        </div>
      )}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export default BeamsBackground;
