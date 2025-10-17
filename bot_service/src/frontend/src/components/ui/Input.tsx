import React from 'react';
import { clsx } from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className, ...rest }) => {
  return (
    <label className="flex flex-col gap-1 text-sm w-full">
      {label && <span className="text-neutral-700 dark:text-neutral-300 font-medium">{label}</span>}
      <input
        className={clsx('w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-neutral-900 dark:text-neutral-100 placeholder-neutral-500 dark:placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition', error && 'border-red-500 ring-red-500', className)}
        {...rest}
      />
      {error && <span className="text-xs text-red-500 dark:text-red-400">{error}</span>}
    </label>
  );
};
