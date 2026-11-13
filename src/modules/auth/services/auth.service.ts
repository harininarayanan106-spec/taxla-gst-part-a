
import { apiClient, ENDPOINTS, setAuthToken } from '@/services/api';
import type {
  LoginCredentials,
  AuthResponse,
  User,
  UserRole,
  RegistrationRequest,
  RegistrationResponse,
} from '../types/auth.types';
import { AUTH_STORAGE_KEYS } from '../constants/auth.constants';

interface BackendLoginUser {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  is_active: boolean;
  role: string;
}

interface BackendLoginResponse {
  token: string;
  token_type: string;
  user: BackendLoginUser;
}

export interface ChangePasswordRequest {
  email: string;
  old_password: string;
  new_password: string;
  confirm_password: string;
}

export interface ChangePasswordResponse {
  message: string;
}

const VALID_ROLES: UserRole[] = [
  'Admin',
  'Associate',
  'Operational Lead',
  'Reviewer',
];

function isValidRole(role: string): role is UserRole {
  return VALID_ROLES.includes(role as UserRole);
}

export const authService = {
  async register(
    request: RegistrationRequest,
  ): Promise<RegistrationResponse> {
    const response = await apiClient<RegistrationResponse>(
      ENDPOINTS.AUTH.REGISTER,
      {
        method: 'POST',
        body: JSON.stringify(request),
      },
    );

    if (
      typeof response?.message !== 'string' ||
      !response.user ||
      typeof response.user.id !== 'number' ||
      typeof response.user.email !== 'string' ||
      typeof response.user.name !== 'string' ||
      typeof response.user.is_active !== 'boolean' ||
      !(
        response.user.phone === null ||
        typeof response.user.phone === 'string'
      ) ||
      !(
        response.user.role === null ||
        isValidRole(response.user.role)
      )
    ) {
      throw new Error('Unexpected registration response');
    }

    return response;
  },

  async login(
    credentials: LoginCredentials,
  ): Promise<AuthResponse> {
    const response = await apiClient<BackendLoginResponse>(
      ENDPOINTS.AUTH.LOGIN,
      {
        method: 'POST',
        body: JSON.stringify(credentials),
      },
    );

    if (
      !response?.token ||
      !response.user ||
      typeof response.user.id !== 'number' ||
      typeof response.user.email !== 'string' ||
      typeof response.user.name !== 'string' ||
      typeof response.user.role !== 'string'
    ) {
      throw new Error('Invalid login response from server');
    }

    const backendUser = response.user;

    if (!isValidRole(backendUser.role)) {
      throw new Error(
        `Unsupported user role received from server: ${backendUser.role}`,
      );
    }

    const user: User = {
      id: backendUser.id,
      email: backendUser.email,
      fullName: backendUser.name,
      role: backendUser.role,
      tenantId: 0,
    };

    setAuthToken(response.token);

    localStorage.setItem(
      AUTH_STORAGE_KEYS.USER,
      JSON.stringify(user),
    );

    return {
      token: response.token,
      user,
    };
  },

  async changePassword(
    request: ChangePasswordRequest,
  ): Promise<ChangePasswordResponse> {
    const response = await apiClient<ChangePasswordResponse>(
      ENDPOINTS.AUTH.CHANGE_PASSWORD,
      {
        method: 'POST',
        body: JSON.stringify(request),
      },
    );

    if (typeof response?.message !== 'string') {
      throw new Error('Unexpected change password response');
    }

    return response;
  },

  logout(): void {
    setAuthToken(null);
    localStorage.removeItem(AUTH_STORAGE_KEYS.USER);
  },

  getCurrentUser(): User | null {
    const raw = localStorage.getItem(AUTH_STORAGE_KEYS.USER);

    if (!raw) {
      return null;
    }

    try {
      const user = JSON.parse(raw) as User;

      if (
        !user ||
        typeof user.id !== 'number' ||
        typeof user.email !== 'string' ||
        typeof user.fullName !== 'string' ||
        !isValidRole(user.role)
      ) {
        return null;
      }

      return user;
    } catch {
      return null;
    }
  },
};
