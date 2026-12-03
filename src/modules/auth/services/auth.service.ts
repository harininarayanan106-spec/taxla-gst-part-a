import { apiClient, ENDPOINTS, setAuthToken } from '@/services/api';
import { getRefreshToken, setRefreshToken } from '@/services/api/interceptors';
import type {
  LoginCredentials,
  AuthResponse,
  User,
  UserRole,
  RegistrationRequest,
  RegistrationResponse,
} from '../types/auth.types';
import { AUTH_STORAGE_KEYS } from '../constants/auth.constants';

interface BackendRole {
  id: number;
  name: string;
  code: string;
  description?: string | null;
}

interface BackendAuthUser {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  is_active: boolean;
  role_id: number;
  role: BackendRole | string | null;
}

interface BackendLoginResponse {
  token: string;
  token_type: string;
  user: BackendAuthUser;
  refresh_token?: string | null;
  expires_in?: number | null;
}

interface BackendRegistrationResponse {
  message: string;
  user: BackendAuthUser;
}

const ROLE_CODE_TO_LABEL: Record<string, UserRole> = {
  admin: 'Admin',
  associate: 'Associate',
  ops_lead: 'Operational Lead',
  review_officer: 'Reviewer',
};

function normalizeRole(role: BackendAuthUser['role']): UserRole | null {
  if (typeof role === 'string') {
    return isValidRole(role) ? role : null;
  }

  if (!role) {
    return null;
  }

  return (
    ROLE_CODE_TO_LABEL[role.code] ??
    (isValidRole(role.name) ? role.name : null)
  );
}

function isBackendAuthUser(
  user: BackendAuthUser | undefined,
): user is BackendAuthUser {
  return Boolean(
    user &&
      typeof user.id === 'number' &&
      typeof user.email === 'string' &&
      typeof user.name === 'string' &&
      (user.phone === null || typeof user.phone === 'string') &&
      typeof user.is_active === 'boolean' &&
      typeof user.role_id === 'number' &&
      (user.role === null ||
        typeof user.role === 'string' ||
        (typeof user.role === 'object' &&
          typeof user.role.id === 'number' &&
          typeof user.role.code === 'string' &&
          typeof user.role.name === 'string')),
  );
}

function toFrontendUser(user: BackendAuthUser): User {
  const role = normalizeRole(user.role);
  if (!role) {
    throw new Error('Unsupported user role received from server');
  }

  return {
    id: user.id,
    email: user.email,
    fullName: user.name,
    role,
    tenantId: 0,
  };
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
    const response = await apiClient<BackendRegistrationResponse>(
      ENDPOINTS.AUTH.REGISTER,
      {
        method: 'POST',
        body: JSON.stringify(request),
      },
    );

    if (
      typeof response?.message !== 'string' ||
      !isBackendAuthUser(response.user)
    ) {
      throw new Error('Unexpected registration response');
    }

    const role = normalizeRole(response.user.role);
    if (!role) {
      throw new Error('Unsupported user role received from server');
    }

    return {
      message: response.message,
      user: {
        id: response.user.id,
        email: response.user.email,
        name: response.user.name,
        phone: response.user.phone,
        is_active: response.user.is_active,
        role,
      },
    };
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

    if (!response?.token || !isBackendAuthUser(response.user)) {
      throw new Error('Invalid login response from server');
    }

    const user = toFrontendUser(response.user);

    setAuthToken(response.token);
    setRefreshToken(response.refresh_token ?? null);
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
    const refresh = getRefreshToken();
    if (refresh) {
      // Best effort: revoke the refresh token server-side (fire and forget).
      apiClient(ENDPOINTS.AUTH.LOGOUT, { method: 'POST', body: JSON.stringify({ refresh_token: refresh }) }).catch(() => undefined);
    }
    setAuthToken(null);
    setRefreshToken(null);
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
