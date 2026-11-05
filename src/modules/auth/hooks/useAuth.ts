import { useState, useEffect } from 'react';
import { authService } from '../services/auth.service';
import type { User, LoginCredentials } from '../types/auth.types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(() => authService.getCurrentUser());
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    setUser(authService.getCurrentUser());
  }, []);

  const login = async (credentials: LoginCredentials) => {
    setLoading(true);
    try {
      const res = await authService.login(credentials);
      setUser(res.user);
      return res;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    logout,
  };
}

