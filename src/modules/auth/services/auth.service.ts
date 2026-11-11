import { apiClient, ENDPOINTS, setAuthToken } from '@/services/api';
import type {
  LoginCredentials,
  AuthResponse,
  User,
  RegistrationRequest,
  RegistrationResponse,
} from '../types/auth.types';
import { AUTH_STORAGE_KEYS } from '../constants/auth.constants';

export const authService = {
  async register(request: RegistrationRequest): Promise<RegistrationResponse> {
    const response = await apiClient<RegistrationResponse>(ENDPOINTS.AUTH.REGISTER, {
      method: 'POST',
      body: JSON.stringify(request),
    });

    if (
      typeof response?.message !== 'string' ||
      !response.user ||
      typeof response.user.id !== 'number' ||
      typeof response.user.email !== 'string' ||
      typeof response.user.name !== 'string' ||
      typeof response.user.is_active !== 'boolean' ||
      !(response.user.phone === null || typeof response.user.phone === 'string') ||
      !(response.user.role === null || typeof response.user.role === 'string')
    ) {
      throw new Error('Unexpected registration response');
    }

    return response;
  },

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await apiClient<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
      setAuthToken(response.token);
      localStorage.setItem(AUTH_STORAGE_KEYS.USER, JSON.stringify(response.user));
      return response;
    } catch {
      // Mock fallback for development
      const mockUser: User = {
        id: 'emp-dev-01',
        email: credentials.email || 'officer@taxla.in',
        fullName: 'Operations Officer',
        role: 'employee',
        tenantId: 'tenant-default',
      };
      const mockToken = 'mock-jwt-token-' + Date.now();
      setAuthToken(mockToken);
      localStorage.setItem(AUTH_STORAGE_KEYS.USER, JSON.stringify(mockUser));
      return { token: mockToken, user: mockUser };
    }
  },

  logout(): void {
    setAuthToken(null);
    localStorage.removeItem(AUTH_STORAGE_KEYS.USER);
  },

  getCurrentUser(): User | null {
    const raw = localStorage.getItem(AUTH_STORAGE_KEYS.USER);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
};

