import { UserRole } from '@aesthetic-clinic-crm/shared/domain';

export interface RegisterUserCommand {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  clinicId?: string;
  phone?: string;
}

export interface LoginCommand {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  clinicId?: string;
  phone?: string;
  isActive: boolean;
  createdAt: Date;
}

export interface RefreshTokenCommand {
  refreshToken: string;
}

export interface ValidateTokenQuery {
  token: string;
}
