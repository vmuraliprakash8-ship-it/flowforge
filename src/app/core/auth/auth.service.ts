import { computed, Injectable, signal } from '@angular/core';
import { defer, delay, Observable, of, throwError } from 'rxjs';
import { AuthUser, LoginCredentials } from './auth.models';

const SESSION_KEY = 'flowforge.demo-session';
const DEMO_SESSION_MARKER = 'admin';
const DEMO_USER: AuthUser = {
  id: 'user-demo-admin',
  fullName: 'Avery Morgan',
  email: 'admin@flowforge.dev',
  role: 'Administrator',
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  static readonly demoCredentials: Readonly<LoginCredentials> = Object.freeze({
    email: DEMO_USER.email,
    password: 'FlowForge!2026',
  });

  private readonly userState = signal<AuthUser | null>(this.restoreSession());

  readonly user = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => this.userState() !== null);

  login(credentials: LoginCredentials): Observable<AuthUser> {
    return defer(() => {
      const email = credentials.email.trim().toLowerCase();
      const demoCredentials = AuthService.demoCredentials;

      if (email !== demoCredentials.email || credentials.password !== demoCredentials.password) {
        return throwError(() => new Error('Invalid email or password.'));
      }

      sessionStorage.setItem(SESSION_KEY, DEMO_SESSION_MARKER);
      this.userState.set(DEMO_USER);
      return of(DEMO_USER).pipe(delay(250));
    });
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
    this.userState.set(null);
  }

  private restoreSession(): AuthUser | null {
    return sessionStorage.getItem(SESSION_KEY) === DEMO_SESSION_MARKER ? DEMO_USER : null;
  }
}
