import React from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import './styles/tailwind.css';
import { useAuthStore } from './store/authStore';

// Hydrate auth tokens from localStorage synchronously before any routing logic runs
// so that PrivateRoute sees the correct authenticated state on first render.
try {
  useAuthStore.getState().restore();
} catch {/* ignore hydration errors */}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30_000,
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>
);
