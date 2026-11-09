export type UserRole = 'USER' | 'PLATFORM_ADMIN';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  emailVerified?: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface CurrentUserPayload {
  user: User;
  stores: any[];
  memberships: any[];
  subscription?: any;
}

