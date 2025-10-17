import React from 'react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

interface ShinyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  shine?: boolean;
  variant?: 'primary' | 'neutral';
}

export const ShinyButton: React.FC<ShinyButtonProps> = ({
  className,
  children,
  shine = true,
  variant = 'primary',
  ...rest
}) => {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={clsx(
        'relative overflow-hidden rounded-md px-5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60',
        variant === 'primary' && 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-indigo-900/30',
        variant === 'neutral' && 'bg-neutral-800 text-neutral-200 hover:bg-neutral-700',
        className,
      )}
      {...rest}
    >
      {shine && (
        <span className="pointer-events-none absolute inset-0 -translate-x-full animate-[shimmer_3s_ease_in_out_infinite] bg-[linear-gradient(120deg,transparent,rgba(255,255,255,0.35),transparent)]" />
      )}
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
};

// Add keyframes via global style injection if not already defined
const styleId = 'shiny-button-keyframes';
if (typeof document !== 'undefined' && !document.getElementById(styleId)) {
  const style = document.createElement('style');
  style.id = styleId;
  style.innerHTML = '@keyframes shimmer { 0% { transform: translateX(-100%);} 50% { transform: translateX(0%);} 100% { transform: translateX(100%);} }';
  document.head.appendChild(style);
}
