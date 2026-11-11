export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'super_admin' | 'admin' | 'employee' | 'client';
  tenantId: string;
}

export interface LoginCredentials {
  email: string;
  password?: string;
  role?: string;
}

export interface RegistrationRequest {
  name: string;
  email: string;
  phone?: string;
  password: string;
  confirm_password: string;
}

export interface RegistrationResponse {
  message: string;
  user: {
    id: number;
    email: string;
    name: string;
    phone: string | null;
    is_active: boolean;
    role: string | null;
  };
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}

