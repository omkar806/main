import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { getMe } from '../api/users';

export function useAuthBootstrap() {
  const { restore, isAuthenticated, setUser, user, logout } = useAuthStore();
  useEffect(() => {
    restore();
  }, [restore]);

  useEffect(() => {
    const load = async () => {
      if (isAuthenticated && !user) {
        try {
          const me = await getMe();
          setUser(me);
        } catch (e: any) {
          if (e?.response?.status === 401) logout();
        }
      }
    };
    load();
  }, [isAuthenticated, user, setUser, logout]);
}
