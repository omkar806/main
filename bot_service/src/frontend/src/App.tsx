import React, { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { useAuthBootstrap } from './hooks/useAuth';
import { useInitializeRoles } from './hooks/useInitializeRoles';
import { ThemeProvider } from './contexts/ThemeContext';

export default function App() {
  // Fetch user profile once tokens are restored.
  useAuthBootstrap();
  
  // Initialize role mapping from API
  useInitializeRoles();
  
  return (
    <ThemeProvider>
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-white dark:bg-neutral-950">
          <div className="p-6 animate-pulse text-neutral-600 dark:text-neutral-400">Loading...</div>
        </div>
      }>
        <RouterProvider router={router} />
      </Suspense>
    </ThemeProvider>
  );
}
