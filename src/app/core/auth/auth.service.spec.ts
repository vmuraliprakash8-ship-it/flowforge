import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('creates a demo session for valid credentials', async () => {
    const service = TestBed.inject(AuthService);
    const user = await firstValueFrom(service.login(AuthService.demoCredentials));

    expect(user.email).toBe(AuthService.demoCredentials.email);
    expect(service.user()).toEqual(user);
    expect(service.isAuthenticated()).toBeTrue();
  });

  it('rejects invalid credentials without authenticating', async () => {
    const service = TestBed.inject(AuthService);
    const login = firstValueFrom(
      service.login({ email: AuthService.demoCredentials.email, password: 'incorrect' }),
    );

    await expectAsync(login).toBeRejectedWithError('Invalid email or password.');
    expect(service.user()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('clears the demo session on logout', async () => {
    const service = TestBed.inject(AuthService);
    await firstValueFrom(service.login(AuthService.demoCredentials));
    service.logout();

    expect(service.user()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(sessionStorage.getItem('flowforge.demo-session')).toBeNull();
  });
});
