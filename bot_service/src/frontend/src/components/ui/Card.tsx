import React from 'react';
import { clsx } from 'clsx';

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...rest }) => (
  <div
    className={clsx('group relative overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 backdrop-blur supports-[backdrop-filter]:bg-white/90 p-6 shadow-sm dark:shadow-black/40 transition hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-md', className)}
    {...rest}
  >
    <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-gradient-to-r from-indigo-500/5 dark:from-indigo-500/10 via-purple-500/5 dark:via-purple-500/10 to-pink-500/5 dark:to-pink-500/10" />
    <div className="relative z-10">{children}</div>
  </div>
);
