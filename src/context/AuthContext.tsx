
import { createContext, useContext, type ReactNode } from 'react';
import { useAuth } from '@/modules/auth';
import type { User, LoginCredentials } from '@/modules/auth';

export type UserRole =
  | 'Admin'
  | 'Associate'
  | 'Operational Lead'
  | 'Reviewer';

export interface Role {
  id: number;
  name: string;
  code: string;
  description?: string | null;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<any>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }

  return context;
}
