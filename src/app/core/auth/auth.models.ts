export type UserRole = 'Administrator' | 'Member';

export interface AuthUser {
  readonly id: string;
  readonly fullName: string;
  readonly email: string;
  readonly role: UserRole;
}

export interface LoginCredentials {
  readonly email: string;
  readonly password: string;
}
