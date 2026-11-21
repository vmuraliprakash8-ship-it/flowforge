import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

interface Breadcrumb {
  label: string;
  url: string;
}

@Component({
  selector: 'app-breadcrumbs',
  imports: [RouterLink],
  templateUrl: './breadcrumbs.component.html',
  styleUrl: './breadcrumbs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbsComponent {
  private readonly router = inject(Router);

  readonly breadcrumbs = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.buildBreadcrumbs()),
      startWith(this.buildBreadcrumbs()),
    ),
    { initialValue: [] as Breadcrumb[] },
  );

  private buildBreadcrumbs(): Breadcrumb[] {
    const breadcrumbs: Breadcrumb[] = [{ label: 'Workspace', url: '/dashboard' }];
    let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    let url = '';

    while (route) {
      const segments = route.url.map((segment) => segment.path);
      if (segments.length > 0) {
        url += `/${segments.join('/')}`;
      }

      const label = route.data['breadcrumb'];
      if (typeof label === 'string') {
        breadcrumbs.push({ label, url: url || '/dashboard' });
      }

      route = route.firstChild;
    }

    return breadcrumbs;
  }
}
