import React from 'react';
import { Link } from 'react-router-dom';

export const AuthLayout: React.FC<{ title: string; subtitle?: string; children: React.ReactNode }> = ({ title, subtitle, children }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-neutral-950">
      <div className="w-full max-w-md space-y-8 relative">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">{title}</h1>
          {subtitle && <p className="text-neutral-400 text-sm">{subtitle}</p>}
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-6 shadow-xl">
          {children}
        </div>
        <p className="text-center text-xs text-neutral-500">© {new Date().getFullYear()} Bot Service</p>
        <div className="text-center text-xs text-neutral-600">
          <Link to="/" className="hover:text-neutral-300">Home</Link>
        </div>
      </div>
    </div>
  );
};
