import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatSidenavModule } from '@angular/material/sidenav';
import { Router, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../../auth/auth.service';
import { BreadcrumbsComponent } from '../breadcrumbs/breadcrumbs.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopNavComponent } from '../top-nav/top-nav.component';

@Component({
  selector: 'app-shell',
  imports: [
    BreadcrumbsComponent,
    MatSidenavModule,
    RouterOutlet,
    SidebarComponent,
    TopNavComponent,
  ],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly isMobile = toSignal(
    this.breakpointObserver.observe('(max-width: 760px)').pipe(map(({ matches }) => matches)),
    { initialValue: false },
  );
  readonly mobileNavOpen = signal(false);
  readonly user = this.authService.user;

  toggleNavigation(): void {
    this.mobileNavOpen.update((opened) => !opened);
  }

  updateNavigationState(opened: boolean): void {
    if (this.isMobile()) {
      this.mobileNavOpen.set(opened);
    }
  }

  closeNavigationOnMobile(): void {
    if (this.isMobile()) {
      this.mobileNavOpen.set(false);
    }
  }

  logout(): Promise<boolean> {
    this.authService.logout();
    return this.router.navigateByUrl('/login');
  }
}
