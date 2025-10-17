import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getRoles } from '../api/users';

/**
 * Hook to initialize role mapping from the API
 * Should be called early in the app lifecycle
 */
export function useInitializeRoles() {
  const { data, isSuccess } = useQuery({
    queryKey: ['roles-init'],
    queryFn: () => getRoles(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  });

  useEffect(() => {
    if (isSuccess && data?.roles) {
      console.log('Roles initialized:', data.roles.length, 'roles loaded');
    }
  }, [isSuccess, data]);

  return { roles: data?.roles || [], isLoading: !isSuccess };
}