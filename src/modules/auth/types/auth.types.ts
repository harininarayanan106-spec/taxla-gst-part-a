
export type UserRole =
  | 'Admin'
  | 'Associate'
  | 'Operational Lead'
  | 'Reviewer';

export interface User {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  tenantId: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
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
    role: UserRole | null;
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
